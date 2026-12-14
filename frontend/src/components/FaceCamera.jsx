import { Camera, Check, CircleAlert, LoaderCircle, RotateCcw, ShieldCheck, VideoOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const ANGLES = [
  { key: 'top', label: 'Top / Front', instruction: 'Face the camera straight on.' },
  { key: 'left', label: 'Left', instruction: 'Turn your face gently to your left.' },
  { key: 'right', label: 'Right', instruction: 'Turn your face gently to your right.' },
  { key: 'bottom', label: 'Bottom', instruction: 'Lower your chin slightly toward your chest.' },
];

export default function FaceCamera({ onImagesChange }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [consented, setConsented] = useState(false);
  const [starting, setStarting] = useState(false);
  const [captures, setCaptures] = useState({});
  const [activeAngle, setActiveAngle] = useState('top');
  const [error, setError] = useState('');

  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(() => {
        setError('Camera preview could not start. Check browser camera permissions.');
      });
    }
  }, [stream]);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setStream(null);
  };

  const handleConsentChange = (event) => {
    const nextConsented = event.target.checked;
    setConsented(nextConsented);
    setError('');

    if (!nextConsented) {
      stopCamera();
      setCaptures({});
      onImagesChange({});
    }
  };

  const startCamera = async () => {
    setError('');
    if (!consented) {
      setError('Please review and accept the image-processing notice first.');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('This browser does not support camera access. Use a secure localhost or HTTPS page.');
      return;
    }

    setStarting(true);
    try {
      const cameraStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
      });
      streamRef.current = cameraStream;
      setStream(cameraStream);
    } catch (cameraError) {
      const message = cameraError.name === 'NotAllowedError'
        ? 'Camera permission was denied. Allow camera access in your browser settings to continue.'
        : 'Could not open the camera. Check that it is connected and not being used by another app.';
      setError(message);
    } finally {
      setStarting(false);
    }
  };

  const captureAngle = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setError('Wait for the camera preview to become clear, then try again.');
      return;
    }

    const maxDimension = 1024;
    const scale = Math.min(1, maxDimension / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);

    const context = canvas.getContext('2d');
    if (!context) {
      setError('Could not prepare the image. Please try again.');
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const nextCaptures = {
      ...captures,
      [activeAngle]: canvas.toDataURL('image/jpeg', 0.9),
    };
    setCaptures(nextCaptures);
    onImagesChange(nextCaptures);
    setError('');

    const nextAngle = ANGLES.find((angle) => !nextCaptures[angle.key]);
    if (nextAngle) {
      setActiveAngle(nextAngle.key);
    } else {
      stopCamera();
    }
  };

  const capturedCount = ANGLES.filter((angle) => captures[angle.key]).length;
  const currentAngle = ANGLES.find((angle) => angle.key === activeAngle);

  return (
    <section className="face-camera-card">
      <div className="face-camera-heading">
        <div>
          <p className="card-overline">FOUR-ANGLE CAPTURE</p>
          <h2>Find a clear, comfortable light</h2>
          <p className="face-camera-subtitle">Follow each prompt. Use bright, even light and move close enough for skin detail while keeping your full face in frame.</p>
        </div>
        <span className="camera-count">{capturedCount}<span> / 4</span></span>
      </div>

      <label className="capture-consent">
        <input type="checkbox" checked={consented} onChange={handleConsentChange} />
        <span className="consent-check-icon"><ShieldCheck size={17} /></span>
        <span>
          <strong>I consent to image analysis</strong>
          <small>Four captured photos will be sent to Google Gemini for a visual estimate. HerbaScan does not save these photos to your account.</small>
        </span>
      </label>

      <div className="camera-workspace">
        <div className="camera-preview">
          {stream ? (
            <>
              <video ref={videoRef} autoPlay muted playsInline aria-label="Live camera preview" />
              <span className="camera-live"><span /> CAMERA ON</span>
              <div className="camera-guide">
                <span className="face-guide-oval" />
                <span>{currentAngle?.instruction}</span>
              </div>
            </>
          ) : (
            <div className="camera-placeholder">
              <span className="camera-placeholder-icon"><VideoOff size={25} /></span>
              <strong>Camera is off</strong>
              <span>Accept the image notice to start your camera.</span>
            </div>
          )}
        </div>

        <div className="camera-controls">
          <div className="active-angle-label">
            <span className="angle-step">{String(ANGLES.findIndex((angle) => angle.key === activeAngle) + 1).padStart(2, '0')}</span>
            <div><small>CURRENT VIEW</small><strong>{currentAngle?.label}</strong></div>
          </div>
          {stream ? (
            <div className="camera-control-actions">
              <button className="button button-primary capture-button" type="button" onClick={captureAngle}>
                <Camera size={16} /> Capture this angle
              </button>
              <button className="button button-quiet stop-camera-button" type="button" onClick={stopCamera}>Turn camera off</button>
            </div>
          ) : (
            <button className="button button-primary capture-button" type="button" onClick={startCamera} disabled={!consented || starting}>
              {starting ? <LoaderCircle className="spin" size={16} /> : <Camera size={16} />}
              {starting ? 'Opening camera…' : 'Start camera'}
            </button>
          )}
        </div>
      </div>

      <div className="angle-grid" aria-label="Face angle captures">
        {ANGLES.map((angle, index) => {
          const image = captures[angle.key];
          const active = activeAngle === angle.key;
          return (
            <article className={`angle-tile${active ? ' angle-active' : ''}${image ? ' angle-captured' : ''}`} key={angle.key}>
              {image ? (
                <img className="angle-thumbnail" src={image} alt={`${angle.label} captured face`} />
              ) : (
                <div className="angle-empty"><span>{String(index + 1).padStart(2, '0')}</span><Camera size={17} /></div>
              )}
              <div className="angle-tile-footer">
                <span>{angle.label}</span>
                {image ? (
                  <button type="button" className="retake-button" onClick={() => setActiveAngle(angle.key)}><RotateCcw size={12} /> Retake</button>
                ) : (
                  <button type="button" className="select-angle-button" onClick={() => setActiveAngle(angle.key)}>Select</button>
                )}
              </div>
              {image && <span className="capture-check"><Check size={12} /></span>}
            </article>
          );
        })}
      </div>

      <div className="camera-privacy-note">
        <ShieldCheck size={14} />
        <span>Images are sent only when you choose Analyze. They are not stored in your HerbaScan account.</span>
      </div>

      {error && <div className="camera-error" role="alert"><CircleAlert size={16} />{error}</div>}
    </section>
  );
}
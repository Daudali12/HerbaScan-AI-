import { ArrowRight, Check, CircleAlert, Leaf, LoaderCircle, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AllergyBanner from '../components/AllergyBanner';
import ConfirmModal from '../components/ConfirmModal';
import FaceCamera from '../components/FaceCamera';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const REQUIRED_ANGLES = ['top', 'left', 'right', 'bottom'];
const SKIN_CONDITIONS = ['Acne', 'Eczema', 'Dark Spots', 'Rosacea', 'Dry Skin'];

export default function ScanDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [images, setImages] = useState({});
  const [cameraKey, setCameraKey] = useState(0);
  const [analysis, setAnalysis] = useState(null);
  const [confirmationAnalysis, setConfirmationAnalysis] = useState(null);
  const [manualCondition, setManualCondition] = useState('');
  const [resultType, setResultType] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const allAnglesCaptured = REQUIRED_ANGLES.every((angle) => Boolean(images[angle]));

  const resetScan = (nextNotice = '') => {
    setImages({});
    setAnalysis(null);
    setConfirmationAnalysis(null);
    setManualCondition('');
    setResultType('');
    setShowConfirm(false);
    setCameraKey((current) => current + 1);
    setError('');
    setNotice(nextNotice);
  };

  const analyzeImages = async () => {
    setAnalyzing(true);
    setError('');
    setNotice('');
    setAnalysis(null);
    setConfirmationAnalysis(null);
    setResultType('');
    setShowConfirm(false);

    try {
      const { data } = await api.post(
        '/prescriptions/analyze',
        { images },
        { timeout: 70_000 }
      );
      setAnalysis(data);

      if (!data.faceDetected) {
        setResultType('no-face');
      } else if (data.needsRetake) {
        setResultType('needs-retake');
      } else if (data.detectedIllness === 'Healthy Skin') {
        setResultType('healthy');
      } else {
        setConfirmationAnalysis(data);
        setShowConfirm(true);
      }
    } catch (requestError) {
      const message = requestError.code === 'ECONNABORTED' || requestError.code === 'ETIMEDOUT'
        ? 'Skin analysis took too long to respond. Check your connection and try again.'
        : requestError.response?.data?.message || 'Could not analyze these images. Please try again.';
      setError(message);
    } finally {
      setAnalyzing(false);
    }
  };

  const submitConfirmation = async (userConfirmed) => {
    setConfirming(true);
    setError('');

    try {
      const detectedIllness = confirmationAnalysis.detectedIllness;
      const { data } = await api.post('/prescriptions/generate', {
        detectedIllness,
        userConfirmed,
      });

      setShowConfirm(false);
      if (!userConfirmed) {
        resetScan('Detection discarded. You can capture the four angles again.');
        return;
      }

      if (!data.safeRemedyFound) {
        navigate('/prescription', {
          state: {
            safeRemedyFound: false,
            userAllergies: data.userAllergies || user?.allergies || [],
            detectedIllness,
          },
        });
        return;
      }

      navigate('/prescription', {
        state: {
          safeRemedyFound: true,
          remedy: data.remedy,
          reminder: data.reminder,
          userAllergies: data.userAllergies,
          detectedIllness,
        },
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save your confirmation. Please try again.');
    } finally {
      setConfirming(false);
    }
  };

  const confirmUserReportedCondition = () => {
    if (!manualCondition) return;

    setConfirmationAnalysis({
      detectedIllness: manualCondition,
      observations: `The scan returned Healthy Skin. You reported a possible ${manualCondition} concern; confirm only if this matches what you see.`,
      userReported: true,
    });
    setError('');
    setShowConfirm(true);
  };

  return (
    <main className="content-page dashboard-page">
      <section className="welcome-row">
        <div>
          <p className="eyebrow"><span className="eyebrow-dot" /> YOUR PERSONAL SPACE</p>
          <h1>Good to see you, <span>{user?.name?.split(' ')[0] || 'friend'}.</span></h1>
          <p className="welcome-copy">Your saved skin sensitivities are checked before image analysis.</p>
        </div>
        <div className="welcome-mark"><Sparkles size={25} /></div>
      </section>

      <AllergyBanner />

      <section className="scan-flow-section">
        <div className="section-title-row">
          <div><p className="eyebrow">YOUR NEXT STEP</p><h2>Capture four angles</h2></div>
          <span className="scan-step-badge">01 <span>/</span> 02</span>
        </div>

        <FaceCamera key={cameraKey} onImagesChange={setImages} />

        <div className="analyze-row">
          <div className="analysis-disclaimer"><ShieldCheck size={15} /><span>AI provides a visual estimate only—not a diagnosis.</span></div>
          <button
            type="button"
            className="button button-primary analyze-button"
            onClick={analyzeImages}
            disabled={!allAnglesCaptured || analyzing || confirming}
          >
            {analyzing ? <LoaderCircle className="spin" size={17} /> : <Sparkles size={17} />}
            {analyzing ? 'Analyzing four angles…' : 'Analyze 4 Angles'}
            {!analyzing && <ArrowRight size={16} />}
          </button>
        </div>
      </section>

      {error && <div className="form-error scan-feedback" role="alert">{error}</div>}
      {notice && resultType !== 'no-remedy' && <div className="scan-notice" role="status"><ShieldCheck size={17} />{notice}</div>}

      {analysis && resultType === 'no-face' && (
        <section className="analysis-result result-retry" role="status">
          <CircleAlert size={21} />
          <div><p className="card-overline">FACE NOT CLEARLY VISIBLE</p><h3>Let’s try those photos again</h3><p>{analysis.observations}</p></div>
          <button className="button button-quiet" type="button" onClick={() => resetScan()}><RotateCcw size={15} /> Retake</button>
        </section>
      )}

      {analysis && resultType === 'needs-retake' && (
        <section className="analysis-result result-retry" role="status">
          <CircleAlert size={21} />
          <div>
            <p className="card-overline">SKIN DETAILS NOT CLEAR ENOUGH</p>
            <h3>Please retake in brighter light</h3>
            <p>{analysis.observations}</p>
          </div>
          <button className="button button-quiet" type="button" onClick={() => resetScan()}><RotateCcw size={15} /> Retake</button>
        </section>
      )}

      {analysis && resultType === 'healthy' && (
        <section className="analysis-result result-healthy" role="status">
          <span className="healthy-check"><Check size={20} /></span>
          <div>
            <p className="card-overline">VISUAL ESTIMATE</p>
            <h3>Healthy skin appearance</h3>
            <p>{analysis.observations}</p>
            <small>This is an AI visual estimate, not a medical diagnosis.</small>
            <div className="healthy-override">
              <label htmlFor="manual-skin-condition">Notice a skin issue anyway?</label>
              <div className="healthy-override-controls">
                <select
                  id="manual-skin-condition"
                  value={manualCondition}
                  onChange={(event) => setManualCondition(event.target.value)}
                >
                  <option value="">Choose a concern</option>
                  {SKIN_CONDITIONS.map((condition) => (
                    <option key={condition} value={condition}>{condition}</option>
                  ))}
                </select>
                <button
                  className="button button-quiet"
                  type="button"
                  onClick={confirmUserReportedCondition}
                  disabled={!manualCondition}
                >
                  Review concern
                </button>
              </div>
              <small>We’ll ask you to confirm before checking for a safe option.</small>
            </div>
          </div>
          <button className="button button-quiet" type="button" onClick={() => resetScan()}><RotateCcw size={15} /> Scan again</button>
        </section>
      )}

      {resultType === 'no-remedy' && (
        <section className="analysis-result result-retry" role="status">
          <CircleAlert size={21} />
          <div><p className="card-overline">NO SAFE MATCH</p><h3>No allergy-safe option was found</h3><p>{notice || 'Your allergy profile excluded the available options. Review your profile or try another scan.'}</p></div>
          <Link className="button button-quiet" to="/allergies">Review allergies</Link>
        </section>
      )}

      <p className="dashboard-note"><ShieldCheck size={14} /> Images are sent to Google Gemini for analysis and are not saved to your HerbaScan account.</p>
      <ConfirmModal
        analysis={showConfirm ? confirmationAnalysis : null}
        onConfirm={() => submitConfirmation(true)}
        onReject={() => submitConfirmation(false)}
        submitting={confirming}
        error={error}
      />
    </main>
  );
}
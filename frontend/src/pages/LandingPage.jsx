import {
  ArrowDown,
  ArrowRight,
  Camera,
  Leaf,
  ScanFace,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const features = [
  {
    icon: Camera,
    title: 'A guided four-angle scan',
    description: 'Capture clear views at your own pace, with simple prompts at every step.',
  },
  {
    icon: ShieldCheck,
    title: 'Your allergies stay in view',
    description: 'Saved sensitivities are checked before a care suggestion is shown.',
  },
  {
    icon: Leaf,
    title: 'You stay in control',
    description: 'Review the observation yourself before choosing what happens next.',
  },
];

export default function LandingPage() {
  return (
    <main className="landing-page">
      <section className="landing-hero">
        <div className="landing-copy">
          <p className="landing-eyebrow"><span /> SKIN INSIGHT, WITH CARE</p>
          <h1>Get to know<br />your skin <span>better.</span></h1>
          <p className="landing-description">
            A thoughtful place to review visible skin concerns, keep your sensitivities close,
            and explore a care routine that starts with you.
          </p>
          <div className="landing-actions">
            <Link className="button landing-primary" to="/login">
              Sign in to continue <ArrowRight size={17} />
            </Link>
            <Link className="landing-secondary" to="/register">
              Create an account
            </Link>
          </div>
          <p className="landing-trust"><ShieldCheck size={15} /> Your scan is reviewed by you, not treated as a diagnosis.</p>
          <a className="landing-scroll-link" href="#how-it-works">
            Explore how it works <ArrowDown size={14} />
          </a>
        </div>

        <div className="landing-visual" aria-label="Illustration of a guided skin scan">
          <div className="landing-visual-glow" />
          <div className="landing-scan-window">
            <div className="landing-scan-topline">
              <span><i /> CAMERA READY</span>
              <span>01 / 04</span>
            </div>
            <div className="landing-face-wrap" aria-hidden="true">
              <svg className="landing-face-art" viewBox="0 0 300 360" fill="none">
                <defs>
                  <linearGradient id="faceStroke" x1="52" y1="35" x2="246" y2="319" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#CB8CFF" />
                    <stop offset="1" stopColor="#56D6F4" />
                  </linearGradient>
                  <radialGradient id="faceGlow" cx="0" cy="0" r="1" gradientTransform="translate(149 164) rotate(90) scale(151 102)" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#8B63F6" stopOpacity=".24" />
                    <stop offset="1" stopColor="#35C9E9" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <ellipse cx="150" cy="177" rx="112" ry="148" fill="url(#faceGlow)" />
                <path d="M150 31c-54 0-87 42-87 104v42c0 70 39 127 87 127s87-57 87-127v-42c0-62-33-104-87-104Z" stroke="url(#faceStroke)" strokeWidth="2" />
                <path d="M93 143c15-10 30-10 45 0m24 0c15-10 30-10 45 0" stroke="url(#faceStroke)" strokeWidth="2" strokeLinecap="round" />
                <path d="M99 164c11 9 23 9 34 0m34 0c11 9 23 9 34 0" stroke="url(#faceStroke)" strokeWidth="2" strokeLinecap="round" />
                <path d="M150 163v49l-12 11c8 6 16 6 24 0" stroke="url(#faceStroke)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M126 249c15 11 33 11 48 0" stroke="url(#faceStroke)" strokeWidth="2" strokeLinecap="round" />
                <path d="M62 164H38m224 0h-24M150 30V9m0 316v-21" stroke="#A98CFF" strokeOpacity=".65" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="92" cy="202" r="3" fill="#C68BFF" />
                <circle cx="208" cy="202" r="3" fill="#55D6F1" />
              </svg>
              <span className="landing-scan-line" />
              <span className="landing-focus-corner corner-top-left" />
              <span className="landing-focus-corner corner-top-right" />
              <span className="landing-focus-corner corner-bottom-left" />
              <span className="landing-focus-corner corner-bottom-right" />
            </div>
            <div className="landing-scan-caption">
              <span><ScanFace size={16} /> Guided skin scan</span>
              <span className="landing-scan-progress"><i /></span>
            </div>
          </div>

          <div className="landing-float-card landing-float-top">
            <span className="landing-float-icon"><Sparkles size={17} /></span>
            <span><small>Personalized</small><strong>Made for your routine</strong></span>
          </div>
          <div className="landing-float-card landing-float-bottom">
            <span className="landing-float-icon"><Leaf size={17} /></span>
            <span><small>Allergy-aware</small><strong>Your profile comes first</strong></span>
          </div>
        </div>
      </section>

      <section className="landing-features" id="how-it-works">
        <div className="landing-section-heading">
          <p className="landing-eyebrow"><span /> A MORE CONSIDERED ROUTINE</p>
          <h2>One clear step at a time.</h2>
          <p>HerbaScan keeps the process simple, transparent, and centered on your choices.</p>
        </div>
        <div className="landing-feature-grid">
          {features.map(({ icon: Icon, title, description }, index) => (
            <article className="landing-feature-card" key={title}>
              <div className="landing-feature-topline">
                <span className="landing-feature-icon"><Icon size={19} /></span>
                <span>0{index + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-bottom-cta">
        <div>
          <p className="landing-eyebrow"><span /> START WITH YOUR PROFILE</p>
          <h2>Your skin. Your sensitivities. <span>Your next step.</span></h2>
        </div>
        <Link className="button landing-primary" to="/register">
          Create your profile <ArrowRight size={17} />
        </Link>
      </section>
      <p className="landing-disclaimer">
        HerbaScan provides general information and is not a medical diagnosis or a substitute for professional care.
      </p>
    </main>
  );
}

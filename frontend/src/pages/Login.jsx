import { ArrowRight, Eye, EyeOff, Leaf, LockKeyhole, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await login({ email, password });
      navigate('/scan', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-layout">
        <section className="auth-intro">
          <div className="eyebrow"><span className="eyebrow-dot" /> Skin insight, with care</div>
          <h1>A little more<br /><span>in tune</span> with you.</h1>
          <p>Your skin is personal. HerbaScan helps you keep your sensitivities close, so every next step starts with what matters to you.</p>
          <div className="intro-points">
            <div className="intro-point"><ShieldCheck size={18} /><span>Your saved allergies, always in view</span></div>
            <div className="intro-point"><Sparkles size={18} /><span>A calmer, more considered routine</span></div>
          </div>
          <div className="intro-orbit"><span><Leaf size={31} /></span></div>
        </section>

        <section className="auth-card">
          <div className="card-heading">
            <span className="card-icon"><Leaf size={20} /></span>
            <div><h2>Welcome back</h2><p>Sign in to pick up where you left off.</p></div>
          </div>

          <form onSubmit={handleSubmit} className="form-stack">
            <label className="form-field">
              <span className="field-label">Email address</span>
              <span className="input-wrap"><Mail size={17} /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" required /></span>
            </label>

            <label className="form-field">
              <span className="field-label">Password</span>
              <span className="input-wrap"><LockKeyhole size={17} /><input type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Enter your password" required /><button className="input-action" type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>
            </label>

            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="button button-primary button-wide" type="submit" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="privacy-note"><ShieldCheck size={15} /><span>Your skin profile is private and protected.</span></div>
          <p className="auth-switch">New to HerbaScan? <Link to="/register">Create an account</Link></p>
        </section>
      </div>
    </main>
  );
}
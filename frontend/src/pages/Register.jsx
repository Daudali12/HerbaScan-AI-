import { ArrowRight, Eye, EyeOff, Leaf, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AllergyTagInput from '../components/AllergyTagInput';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [allergies, setAllergies] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const updateField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await register({ ...form, allergies });
      navigate('/scan', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not create your account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-layout register-layout">
        <section className="auth-intro">
          <div className="eyebrow"><span className="eyebrow-dot" /> A gentler way to understand your skin</div>
          <h1>Start with what<br />your skin <span>needs.</span></h1>
          <p>Create your personal profile and save the ingredients your skin needs to avoid. Your allergy list will be ready before every scan.</p>
          <div className="intro-points">
            <div className="intro-point"><ShieldCheck size={18} /><span>Your profile stays yours</span></div>
            <div className="intro-point"><Leaf size={18} /><span>Allergies saved from day one</span></div>
          </div>
          <div className="intro-orbit orbit-register"><span><Leaf size={31} /></span></div>
        </section>

        <section className="auth-card">
          <div className="card-heading">
            <span className="card-icon"><UserRound size={20} /></span>
            <div><h2>Create your account</h2><p>A few details to get your profile started.</p></div>
          </div>

          <form onSubmit={handleSubmit} className="form-stack">
            <label className="form-field">
              <span className="field-label">Your name</span>
              <span className="input-wrap"><UserRound size={17} /><input name="name" value={form.name} onChange={updateField} autoComplete="name" placeholder="How should we call you?" required /></span>
            </label>

            <label className="form-field">
              <span className="field-label">Email address</span>
              <span className="input-wrap"><Mail size={17} /><input type="email" name="email" value={form.email} onChange={updateField} autoComplete="email" placeholder="you@example.com" required /></span>
            </label>

            <label className="form-field">
              <span className="field-label">Password</span>
              <span className="input-wrap"><LockKeyhole size={17} /><input type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={updateField} autoComplete="new-password" placeholder="Create a password" required /><button className="input-action" type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>
            </label>

            <AllergyTagInput value={allergies} onChange={setAllergies} label="Skin allergies (optional)" />

            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="button button-primary button-wide" type="submit" disabled={submitting}>
              {submitting ? 'Creating your profile…' : 'Create account'}
              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>

          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </section>
      </div>
    </main>
  );
}
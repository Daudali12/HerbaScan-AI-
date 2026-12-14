import { ArrowLeft, Check, Leaf, Save, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AllergyTagInput from '../components/AllergyTagInput';
import { useAuth } from '../context/AuthContext';

export default function AllergyProfile() {
  const { user, updateAllergies } = useAuth();
  const [allergies, setAllergies] = useState(user?.allergies || []);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setAllergies(user?.allergies || []);
  }, [user?.allergies]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setSaved(false);

    try {
      await updateAllergies(allergies);
      setSaved(true);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not save your allergies.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="content-page">
      <div className="page-topline"><Link to="/scan" className="back-link"><ArrowLeft size={15} /> Back to dashboard</Link><span className="page-kicker"><ShieldCheck size={15} /> PERSONAL PROFILE</span></div>
      <div className="profile-layout">
        <section className="profile-intro">
          <span className="large-icon"><Leaf size={24} /></span>
          <p className="eyebrow">YOUR SKIN, YOUR NOTES</p>
          <h1>Allergy <span>profile</span></h1>
          <p className="profile-copy">Keep the ingredients your skin reacts to in one place. We’ll show this list before a scan so you can check it at a glance.</p>
          <div className="profile-callout"><ShieldCheck size={18} /><span>Only you can update your saved allergy list.</span></div>
        </section>

        <section className="profile-card">
          <div className="profile-card-heading"><div><h2>Saved skin allergies</h2><p>{allergies.length} {allergies.length === 1 ? 'ingredient' : 'ingredients'} on your list</p></div><span className="count-bubble">{allergies.length}</span></div>
          <form onSubmit={handleSubmit}>
            <AllergyTagInput value={allergies} onChange={(next) => { setAllergies(next); setSaved(false); }} label="Ingredients to avoid" />
            {error && <div className="form-error" role="alert">{error}</div>}
            {saved && <div className="form-success" role="status"><Check size={16} /> Your allergy profile is up to date.</div>}
            <button type="submit" className="button button-primary button-wide save-button" disabled={submitting}>
              <Save size={16} />{submitting ? 'Saving changes…' : 'Save allergy profile'}
            </button>
          </form>
          <div className="profile-footnote">Allergies are personal. If you’re unsure about a reaction, check with a qualified healthcare professional.</div>
        </section>
      </div>
    </main>
  );
}
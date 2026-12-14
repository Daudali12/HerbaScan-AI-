import { AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AllergyBanner() {
  const { user } = useAuth();
  const allergies = user?.allergies || [];

  return (
    <section className="allergy-banner scan-allergy-banner">
      <div className="banner-heading">
        <span className="banner-icon"><ShieldCheck size={19} /></span>
        <div>
          <p className="banner-eyebrow">CHECKED BEFORE CAMERA ACCESS</p>
          <h2>Your saved skin allergies</h2>
        </div>
        <Link className="text-link banner-edit" to="/allergies">
          Edit list <ArrowRight size={14} />
        </Link>
      </div>

      {allergies.length > 0 ? (
        <div className="saved-allergies">
          {allergies.map((allergy) => (
            <span className="saved-allergy" key={allergy}>
              <span />
              {allergy}
            </span>
          ))}
        </div>
      ) : (
        <div className="empty-allergies">
          <AlertCircle size={17} />
          <span>No allergies saved. You can add ingredients to avoid before continuing.</span>
          <Link to="/allergies">Add allergies <ArrowRight size={14} /></Link>
        </div>
      )}
    </section>
  );
}
import { AlertTriangle, Check, Clock3, Leaf, Mail, ShieldCheck } from 'lucide-react';

function formatTime(value) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value || '');
  if (!match) return value;

  const hour = Number(match[1]);
  const suffix = hour < 12 ? 'AM' : 'PM';
  return `${hour % 12 || 12}:${match[2]} ${suffix}`;
}

function formatDate(value) {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export default function UsageGuideCard({
  remedy,
  reminder,
  userAllergies = [],
  userEmail = '',
}) {
  if (!remedy) return null;

  const applicationTimes = reminder?.reminderTimes?.length
    ? reminder.reminderTimes
    : remedy.applicationTimes || [];
  const duration = Number(remedy.durationMonths);
  const durationLabel = `${duration} ${duration === 1 ? 'Month' : 'Months'}`;
  const reminderIsActive = Boolean(reminder?.isActive);
  const reminderIsPaused = Boolean(reminder && !reminder.isActive);

  return (
    <article className="usage-guide-card">
      <header className="usage-guide-heading">
        <span className="usage-guide-icon"><Leaf size={21} /></span>
        <div>
          <p className="eyebrow">YOUR HERBAL CARE GUIDE</p>
          <h2>{remedy.herbName}</h2>
          <p className="usage-guide-condition">
            For {remedy.illness} <span>·</span> {remedy.severity || 'mild'} appearance
          </p>
        </div>
      </header>

      <section className="allergy-verification">
        <div className="verification-title"><ShieldCheck size={17} /><strong>Allergy-safe match</strong></div>
        <p>Your saved sensitivities were checked before this remedy was selected.</p>
        <div className="guide-list-block">
          <span className="guide-label">Saved allergies excluded</span>
          {userAllergies.length ? (
            <div className="guide-chips">
              {userAllergies.map((allergy) => <span className="guide-chip allergy-chip" key={allergy}>{allergy}</span>)}
            </div>
          ) : <span className="guide-muted">No saved allergies on your profile.</span>}
        </div>
        <div className="guide-list-block">
          <span className="guide-label">Remedy ingredients</span>
          <div className="guide-chips">
            {(remedy.ingredients || []).map((ingredient) => (
              <span className="guide-chip ingredient-chip" key={ingredient}><Check size={12} />{ingredient}</span>
            ))}
          </div>
        </div>
      </section>

      <div className="usage-guide-grid">
        <section className="guide-detail">
          <div className="guide-detail-title"><Clock3 size={16} /><h3>When to apply</h3></div>
          {applicationTimes.length ? (
            <div className="guide-times">
              {applicationTimes.map((time) => <span key={time}>{formatTime(time)}</span>)}
            </div>
          ) : <p className="guide-muted">No application times are set.</p>}
          <p className="guide-detail-copy">Follow these times consistently during your course.</p>
        </section>

        <section className="guide-detail guide-avoid">
          <div className="guide-detail-title"><AlertTriangle size={16} /><h3>When not to apply</h3></div>
          <p>{remedy.avoidNotes || 'Stop use if irritation occurs and seek advice from a qualified healthcare professional.'}</p>
        </section>

        <section className="guide-detail">
          <div className="guide-detail-title"><Leaf size={16} /><h3>How to use</h3></div>
          <p><strong className="guide-inline-label">Amount:</strong> {remedy.dosageQuantity}</p>
          <p>{remedy.usageInstructions}</p>
        </section>

        <section className="guide-detail">
          <div className="guide-detail-title"><Clock3 size={16} /><h3>Course duration</h3></div>
          <strong className="course-duration">{Number.isFinite(duration) && duration > 0 ? durationLabel : 'As directed'}</strong>
          {reminder && (
            <div className="course-dates">
              <span>Started <strong>{formatDate(reminder.startDate)}</strong></span>
              <span>Ends <strong>{formatDate(reminder.endDate)}</strong></span>
            </div>
          )}
        </section>
      </div>

      <footer className={`email-schedule-status${reminderIsActive ? ' is-active' : ''}`}>
        <Mail size={17} />
        <div>
          <strong>
            {reminderIsActive
              ? 'Daily email reminders are active'
              : reminderIsPaused
                ? 'Email reminders are paused'
                : 'No active email reminder'}
          </strong>
          <p>
            {reminderIsActive
              ? `Scheduled at ${applicationTimes.map(formatTime).join(' and ') || 'your application times'}${userEmail ? ` · sent to ${userEmail}` : ' · sent to your registered email'}.`
              : reminderIsPaused
                ? 'Resume this reminder from the reminder history below.'
                : 'There is no active schedule for this course.'}
          </p>
        </div>
        <span className={`reminder-status-pill${reminderIsActive ? ' active' : ''}`}>
          {reminderIsActive ? 'ACTIVE' : reminderIsPaused ? 'PAUSED' : 'NONE'}
        </span>
      </footer>
    </article>
  );
}
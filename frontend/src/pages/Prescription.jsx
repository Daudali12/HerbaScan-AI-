import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock3,
  History,
  Leaf,
  LoaderCircle,
  Pause,
  Play,
  RotateCw,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import UsageGuideCard from '../components/UsageGuideCard';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function getId(value) {
  return value && typeof value === 'object' ? String(value._id || '') : String(value || '');
}

function formatDate(value, includeTime = false) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(includeTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  }).format(date);
}

function formatTime(value) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value || '');
  if (!match) return value;
  const hour = Number(match[1]);
  return `${hour % 12 || 12}:${match[2]} ${hour < 12 ? 'AM' : 'PM'}`;
}

export default function Prescription() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const routeState = location.state || {};
  const [remedy, setRemedy] = useState(routeState.remedy || null);
  const [reminder, setReminder] = useState(routeState.reminder || null);
  const [userAllergies, setUserAllergies] = useState(
    Array.isArray(routeState.userAllergies) ? routeState.userAllergies : user?.allergies || []
  );
  const [detectedIllness, setDetectedIllness] = useState(routeState.detectedIllness || '');
  const [noSafeMatch, setNoSafeMatch] = useState(routeState.safeRemedyFound === false);
  const [scanHistory, setScanHistory] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [switchingRemedy, setSwitchingRemedy] = useState(false);
  const [togglingReminderId, setTogglingReminderId] = useState('');
  const [savingReminderTimesId, setSavingReminderTimesId] = useState('');

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError('');

    try {
      const { data } = await api.get('/prescriptions/history');
      if (
        !Array.isArray(data.scanHistory) ||
        !Array.isArray(data.reminders) ||
        (data.pausedReminders !== undefined && !Array.isArray(data.pausedReminders))
      ) {
        throw new Error('The server returned an invalid prescription history response.');
      }

      setScanHistory(data.scanHistory);
      const allReminders = [...data.reminders, ...(data.pausedReminders || [])];
      setReminders(allReminders);

      if (routeState.safeRemedyFound !== false) {
        const latestPrescription = data.scanHistory.find((entry) =>
          entry.userConfirmed &&
          entry.prescribedRemedyId &&
          typeof entry.prescribedRemedyId === 'object' &&
          entry.prescribedRemedyId.herbName
        );

        if (latestPrescription) {
          const historyRemedy = latestPrescription.prescribedRemedyId;
          const routeRemedyMatches =
            !routeState.remedy ||
            getId(routeState.remedy._id) === getId(historyRemedy._id);

          if (routeRemedyMatches) {
            const historyReminder = allReminders.find(
              (entry) => getId(entry.remedyId) === getId(historyRemedy._id)
            );
            setRemedy(historyRemedy);
            setReminder(historyReminder || null);
            setDetectedIllness(latestPrescription.detectedIllness);
            setUserAllergies(user?.allergies || []);
          }
        }
      }
    } catch (error) {
      setHistoryError(
        error.response?.data?.message ||
          error.message ||
          'Could not load your prescription history. Please try again.'
      );
    } finally {
      setHistoryLoading(false);
    }
  }, [routeState.remedy, routeState.safeRemedyFound, user?.allergies]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleTryAnother = async () => {
    if (!remedy?._id || !detectedIllness) return;

    setSwitchingRemedy(true);
    setActionError('');
    setActionNotice('');

    try {
      const { data } = await api.post('/prescriptions/generate', {
        detectedIllness,
        userConfirmed: true,
        excludedRemedyIds: [String(remedy._id)],
      });

      if (!data.safeRemedyFound) {
        setActionNotice(data.message || 'No other allergy-safe remedy is available for this condition.');
        return;
      }

      setRemedy(data.remedy);
      setReminder(data.reminder);
      setUserAllergies(data.userAllergies || user?.allergies || []);
      setNoSafeMatch(false);
      setActionNotice('Switched to another allergy-safe remedy. A new reminder schedule has been created.');
      navigate('/prescription', {
        replace: true,
        state: {
          safeRemedyFound: true,
          remedy: data.remedy,
          reminder: data.reminder,
          userAllergies: data.userAllergies || user?.allergies || [],
          detectedIllness,
        },
      });
    } catch (error) {
      setActionError(error.response?.data?.message || 'Could not find another safe remedy. Please try again.');
    } finally {
      setSwitchingRemedy(false);
    }
  };

  const handleToggleReminder = async (currentReminder) => {
    const reminderId = getId(currentReminder._id);
    if (!reminderId) return;

    setTogglingReminderId(reminderId);
    setActionError('');
    setActionNotice('');

    try {
      const { data } = await api.patch(`/prescriptions/reminders/${reminderId}/toggle`);
      const updatedReminder = data.reminder;
      setReminders((current) => {
        const found = current.some((entry) => getId(entry._id) === reminderId);
        return found
          ? current.map((entry) => getId(entry._id) === reminderId ? updatedReminder : entry)
          : [...current, updatedReminder];
      });
      if (getId(reminder?._id) === reminderId) setReminder(updatedReminder);
      setActionNotice(
        updatedReminder.isActive
          ? 'Reminder schedule resumed.'
          : 'Reminder schedule paused.'
      );
    } catch (error) {
      setActionError(error.response?.data?.message || 'Could not update this reminder. Please try again.');
    } finally {
      setTogglingReminderId('');
    }
  };

  const handleSaveReminderTimes = async (reminderId, reminderTimes) => {
    setSavingReminderTimesId(reminderId);
    setActionError('');
    setActionNotice('');

    try {
      const { data } = await api.patch(
        `/prescriptions/reminders/${reminderId}/times`,
        { reminderTimes }
      );
      const updatedReminder = data.reminder;
      setReminders((current) => {
        const found = current.some((entry) => getId(entry._id) === reminderId);
        return found
          ? current.map((entry) => getId(entry._id) === reminderId ? updatedReminder : entry)
          : [...current, updatedReminder];
      });
      if (getId(reminder?._id) === reminderId) setReminder(updatedReminder);
      setActionNotice('Your reminder times were saved.');
      return true;
    } catch (error) {
      setActionError(
        error.response?.data?.message ||
          'Could not save your reminder times. Please try again.'
      );
      return false;
    } finally {
      setSavingReminderTimesId('');
    }
  };

  const activeReminders = reminders.filter((entry) => entry.isActive);
  const pausedReminders = reminders.filter((entry) => !entry.isActive);

  return (
    <main className="content-page prescription-page">
      <Link to="/scan" className="back-link"><ArrowLeft size={15} /> Back to dashboard</Link>

      <header className="prescription-intro">
        <p className="eyebrow"><span className="eyebrow-dot" /> YOUR PERSONAL CARE PLAN</p>
        <h1>Herbal care, <span>made clear.</span></h1>
        <p>Review your allergy-checked remedy, application guide, and browser reminder schedule.</p>
      </header>

      {noSafeMatch && (
        <section className="no-safe-remedy" role="status">
          <span className="no-safe-icon"><CircleAlert size={20} /></span>
          <div>
            <h2>No allergy-safe remedy matched{detectedIllness ? ` for ${detectedIllness}` : ''}.</h2>
            <p>Available remedies were checked against your saved allergies, and none could be recommended safely.</p>
            <Link to="/allergies" className="text-action"><ShieldCheck size={14} /> Review your allergy profile</Link>
          </div>
        </section>
      )}

      {actionError && <div className="form-error prescription-feedback" role="alert">{actionError}</div>}
      {actionNotice && <div className="prescription-action-notice" role="status"><CheckCircle2 size={16} />{actionNotice}</div>}

      {remedy && (
        <>
          <UsageGuideCard
            remedy={remedy}
            reminder={reminder}
            userAllergies={userAllergies}
            userEmail={user?.email || ''}
            onSaveReminderTimes={handleSaveReminderTimes}
            savingReminderTimesId={savingReminderTimesId}
          />
          <div className="remedy-alternatives">
            <p>Want a different option for {detectedIllness || remedy.illness}?</p>
            <button
              type="button"
              className="button button-quiet button-small"
              onClick={handleTryAnother}
              disabled={switchingRemedy}
            >
              {switchingRemedy ? <LoaderCircle className="spin" size={15} /> : <RotateCw size={15} />}
              Try Another Safe Remedy
            </button>
          </div>
        </>
      )}

      {!remedy && !noSafeMatch && !historyLoading && (
        <section className="prescription-empty">
          <span><Leaf size={22} /></span>
          <h2>No prescription to show yet</h2>
          <p>Complete a scan and confirm a detected concern to receive an allergy-checked care guide.</p>
          <Link to="/scan" className="button button-primary">Go to scan dashboard</Link>
        </section>
      )}

      <section className="history-section" aria-labelledby="reminder-history-title">
        <div className="history-section-heading">
          <div>
            <p className="eyebrow">YOUR ROUTINE</p>
            <h2 id="reminder-history-title"><Clock3 size={19} /> Reminder schedule</h2>
          </div>
          <span className="history-count">{activeReminders.length} active</span>
        </div>

        {activeReminders.length > 0 ? (
          <div className="reminder-list">
            {activeReminders.map((entry) => (
              <ReminderRow
                key={entry._id}
                reminder={entry}
                isBusy={togglingReminderId === getId(entry._id)}
                onToggle={handleToggleReminder}
              />
            ))}
          </div>
        ) : !historyLoading && (
          <p className="history-empty">No active reminders. A reminder is created when a safe remedy is prescribed.</p>
        )}

        {pausedReminders.length > 0 && (
          <div className="paused-reminder-group">
            <h3>Paused reminders</h3>
            <div className="reminder-list">
              {pausedReminders.map((entry) => (
                <ReminderRow
                  key={entry._id}
                  reminder={entry}
                  isBusy={togglingReminderId === getId(entry._id)}
                  onToggle={handleToggleReminder}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="history-section scan-history-section" aria-labelledby="scan-history-title">
        <div className="history-section-heading">
          <div>
            <p className="eyebrow">YOUR RECENT ACTIVITY</p>
            <h2 id="scan-history-title"><History size={19} /> Recent scan history</h2>
          </div>
          <span className="history-count">Latest 20</span>
        </div>

        {historyLoading ? (
          <div className="history-loading"><LoaderCircle className="spin" size={18} /> Loading your history…</div>
        ) : scanHistory.length ? (
          <div className="scan-history-list">
            {scanHistory.map((entry) => {
              const prescribedRemedy = entry.prescribedRemedyId && typeof entry.prescribedRemedyId === 'object'
                ? entry.prescribedRemedyId
                : null;
              return (
                <article className="scan-history-row" key={entry._id}>
                  <span className={`scan-history-status ${entry.userConfirmed ? 'confirmed' : 'discarded'}`}>
                    {entry.userConfirmed ? <CheckCircle2 size={16} /> : <CircleAlert size={16} />}
                  </span>
                  <div className="scan-history-details">
                    <strong>{entry.detectedIllness}</strong>
                    <span>{formatDate(entry.scannedAt, true)}</span>
                  </div>
                  <span className={`confirmation-label ${entry.userConfirmed ? 'confirmed' : 'discarded'}`}>
                    {entry.userConfirmed ? 'Confirmed' : 'Discarded'}
                  </span>
                  <span className="history-remedy-name">
                    {prescribedRemedy?.herbName || (entry.userConfirmed ? 'No remedy recorded' : 'No prescription')}
                  </span>
                </article>
              );
            })}
          </div>
        ) : !historyError && (
          <p className="history-empty">Your confirmed and discarded scans will appear here.</p>
        )}

        {historyError && (
          <div className="history-error" role="alert">
            <p>{historyError}</p>
            <button type="button" className="button button-quiet button-small" onClick={loadHistory}>
              <RotateCw size={14} /> Retry
            </button>
          </div>
        )}
      </section>

      <p className="prescription-disclaimer"><ShieldCheck size={14} /> This information is for general guidance and is not a medical diagnosis or a substitute for professional care.</p>
    </main>
  );
}

function ReminderRow({ reminder, isBusy, onToggle }) {
  const times = reminder.reminderTimes || [];
  return (
    <article className={`reminder-row${reminder.isActive ? '' : ' is-paused'}`}>
      <span className={`reminder-row-icon${reminder.isActive ? ' active' : ''}`}>
        {reminder.isActive ? <CalendarDays size={17} /> : <Clock3 size={17} />}
      </span>
      <div className="reminder-row-main">
        <strong>{reminder.herbName}</strong>
        <span>{reminder.illness} · {reminder.dosageQuantity}</span>
        <small>
          {times.length ? times.map(formatTime).join(' · ') : 'No times specified'}
          {' · '}Until {formatDate(reminder.endDate)}
        </small>
      </div>
      <span className={`reminder-status-pill${reminder.isActive ? ' active' : ''}`}>
        {reminder.isActive ? 'ACTIVE' : 'PAUSED'}
      </span>
      <button
        type="button"
        className="button button-quiet button-small reminder-toggle"
        onClick={() => onToggle(reminder)}
        disabled={isBusy}
        aria-label={`${reminder.isActive ? 'Pause' : 'Resume'} reminders for ${reminder.herbName}`}
      >
        {isBusy
          ? <LoaderCircle className="spin" size={14} />
          : reminder.isActive ? <Pause size={14} /> : <Play size={14} />}
        {reminder.isActive ? 'Pause' : 'Resume'}
      </button>
    </article>
  );
}

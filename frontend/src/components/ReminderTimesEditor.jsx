import { LoaderCircle, Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const MAX_TIMES = 6;

export default function ReminderTimesEditor({
  reminder,
  onSave,
  isSaving = false,
}) {
  const savedTimes = Array.isArray(reminder?.reminderTimes)
    ? reminder.reminderTimes
    : [];
  const savedTimesKey = savedTimes.join('|');
  const [times, setTimes] = useState(savedTimes.length ? savedTimes : ['']);
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    setTimes(savedTimes.length ? savedTimes : ['']);
    setSavedMessage('');
  }, [reminder?._id, savedTimesKey]);

  const validTimes =
    times.length > 0 &&
    times.length <= MAX_TIMES &&
    times.every((time) => TIME_PATTERN.test(time)) &&
    new Set(times).size === times.length;
  const hasChanges =
    [...times].sort().join('|') !== [...savedTimes].sort().join('|');

  const updateTime = (index, value) => {
    setSavedMessage('');
    setTimes((current) =>
      current.map((time, currentIndex) =>
        currentIndex === index ? value : time
      )
    );
  };

  const removeTime = (index) => {
    setSavedMessage('');
    setTimes((current) => current.filter((_, currentIndex) => currentIndex !== index));
  };

  const saveTimes = async () => {
    if (!validTimes || !hasChanges || !reminder?._id || !onSave) return;

    const saved = await onSave(
      String(reminder._id),
      [...times].sort()
    );
    setSavedMessage(saved ? 'Reminder times saved.' : '');
  };

  if (!reminder?._id) return null;

  return (
    <section className="reminder-times-editor" aria-label="Set your reminder times">
      <div className="reminder-times-heading">
        <strong>Set Your Reminder Times</strong>
        <span>24-hour clock</span>
      </div>

      <div className="reminder-time-inputs">
        {times.map((time, index) => (
          <div className="reminder-time-input-row" key={`${reminder._id}-${index}`}>
            <label className="sr-only" htmlFor={`reminder-time-${reminder._id}-${index}`}>
              Reminder time {index + 1}
            </label>
            <input
              id={`reminder-time-${reminder._id}-${index}`}
              type="time"
              value={time}
              onChange={(event) => updateTime(index, event.target.value)}
              required
            />
            <button
              type="button"
              className="reminder-time-remove"
              onClick={() => removeTime(index)}
              disabled={times.length === 1 || isSaving}
              aria-label={`Remove reminder time ${index + 1}`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      <div className="reminder-time-actions">
        <button
          type="button"
          className="button button-quiet button-small"
          onClick={() => {
            setSavedMessage('');
            setTimes((current) => current.length < MAX_TIMES ? [...current, ''] : current);
          }}
          disabled={times.length >= MAX_TIMES || isSaving}
        >
          <Plus size={14} /> Add time slot
        </button>
        <button
          type="button"
          className="button button-primary button-small"
          onClick={saveTimes}
          disabled={!validTimes || !hasChanges || isSaving}
        >
          {isSaving ? <LoaderCircle className="spin" size={14} /> : <Save size={14} />}
          Save Reminder Time
        </button>
      </div>

      {savedMessage && <p className="reminder-time-saved" role="status">{savedMessage}</p>}
      <small>Choose 1–6 unique times. Browser alerts use this device’s local time while HerbaScan is open.</small>
    </section>
  );
}

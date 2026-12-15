import { Bell, BellRing, LoaderCircle, RotateCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const REMINDER_REFRESH_INTERVAL = 60_000;
const NOTIFICATION_CHECK_INTERVAL = 15_000;

function getNotificationPermission() {
  return 'Notification' in window ? Notification.permission : 'unsupported';
}

function getLocalTime(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function getLocalDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function BrowserReminderManager() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const userId = user?._id ? String(user._id) : '';
  const remindersRef = useRef([]);
  const lastDeliveryRef = useRef(new Map());
  const storageWarningLoggedRef = useRef(false);
  const [permission, setPermission] = useState(getNotificationPermission);
  const [activeReminderCount, setActiveReminderCount] = useState(0);
  const [historyError, setHistoryError] = useState('');
  const [permissionError, setPermissionError] = useState('');
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const syncPermission = () => setPermission(getNotificationPermission());
    window.addEventListener('focus', syncPermission);
    return () => window.removeEventListener('focus', syncPermission);
  }, []);

  useEffect(() => {
    if (!userId) {
      remindersRef.current = [];
      setActiveReminderCount(0);
      setHistoryError('');
      return undefined;
    }

    const controller = new AbortController();
    let isMounted = true;
    let requestPending = false;

    const checkScheduledReminders = () => {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;

      const now = new Date();
      const scheduledTime = getLocalTime(now);
      const deliveryStamp = `${getLocalDate(now)}:${scheduledTime}`;

      remindersRef.current.forEach((reminder) => {
        if (!reminder.reminderTimes.includes(scheduledTime)) return;

        const reminderId = String(reminder._id);
        const storageKey = `herbascan:browser-reminder:${userId}:${reminderId}`;
        let lastDelivery = lastDeliveryRef.current.get(storageKey);

        try {
          lastDelivery = window.localStorage.getItem(storageKey) || lastDelivery;
        } catch (error) {
          if (!storageWarningLoggedRef.current) {
            console.error('Could not read browser reminder delivery history:', error);
            storageWarningLoggedRef.current = true;
          }
        }

        if (lastDelivery === deliveryStamp) return;

        try {
          const notification = new Notification('HerbaScan reminder', {
            body: 'It is time for your saved care routine.',
            tag: storageKey,
          });
          lastDeliveryRef.current.set(storageKey, deliveryStamp);

          try {
            window.localStorage.setItem(storageKey, deliveryStamp);
          } catch (error) {
            if (!storageWarningLoggedRef.current) {
              console.error('Could not save browser reminder delivery history:', error);
              storageWarningLoggedRef.current = true;
            }
          }

          notification.onclick = () => {
            window.focus();
            notification.close();
          };
        } catch (error) {
          console.error('Could not display a browser reminder:', error);
        }
      });
    };

    const refreshReminders = async () => {
      if (requestPending) return;
      requestPending = true;

      try {
        const { data } = await api.get('/prescriptions/history', {
          signal: controller.signal,
        });
        if (
          !Array.isArray(data.reminders) ||
          (data.pausedReminders !== undefined && !Array.isArray(data.pausedReminders))
        ) {
          throw new Error('The server returned an invalid reminder history response.');
        }

        const activeReminders = [
          ...data.reminders,
          ...(data.pausedReminders || []),
        ].filter((reminder) =>
          reminder.isActive &&
          reminder._id &&
          Array.isArray(reminder.reminderTimes)
        );

        if (!isMounted) return;
        remindersRef.current = activeReminders;
        setActiveReminderCount(activeReminders.length);
        setHistoryError('');
        checkScheduledReminders();
      } catch (error) {
        if (!isMounted || error.code === 'ERR_CANCELED') return;
        console.error('Could not load browser reminder schedules:', error);
        setHistoryError(
          error.response?.data?.message ||
            error.message ||
            'Could not load saved reminder schedules.'
        );
      } finally {
        requestPending = false;
      }
    };

    void refreshReminders();
    const refreshTimer = window.setInterval(
      refreshReminders,
      REMINDER_REFRESH_INTERVAL
    );
    const notificationTimer = window.setInterval(
      checkScheduledReminders,
      NOTIFICATION_CHECK_INTERVAL
    );

    return () => {
      isMounted = false;
      controller.abort();
      window.clearInterval(refreshTimer);
      window.clearInterval(notificationTimer);
    };
  }, [retryCount, userId]);

  const enableNotifications = async () => {
    if (!('Notification' in window)) {
      setPermission('unsupported');
      return;
    }

    setIsRequestingPermission(true);
    setPermissionError('');
    try {
      const requestedPermission = await Notification.requestPermission();
      setPermission(requestedPermission);
    } catch (error) {
      console.error('Could not request browser notification permission:', error);
      setPermissionError('Could not request notification permission. Check your browser settings and try again.');
    } finally {
      setIsRequestingPermission(false);
    }
  };

  if (!userId || pathname !== '/prescription') return null;

  const permissionMessage = {
    unsupported: 'This browser does not support desktop notifications.',
    denied: 'Notifications are blocked. Allow them in this site’s browser settings.',
    granted: activeReminderCount
      ? 'Enabled. Keep HerbaScan open; alerts use this device’s local time.'
      : 'Enabled, but there are no active saved reminder times yet.',
    default: 'Enable browser alerts for your saved reminder times. No email setup is needed.',
  }[permission];

  return (
    <section className="browser-reminder-control" aria-label="Browser reminder settings">
      <span className="browser-reminder-icon">
        {permission === 'granted' ? <BellRing size={18} /> : <Bell size={18} />}
      </span>
      <div className="browser-reminder-copy">
        <strong>Browser reminders</strong>
        <p>{permissionMessage}</p>
        {historyError && <p className="browser-reminder-error" role="alert">{historyError}</p>}
        {permissionError && <p className="browser-reminder-error" role="alert">{permissionError}</p>}
      </div>
      {permission === 'default' && (
        <button
          type="button"
          className="button button-primary button-small"
          onClick={enableNotifications}
          disabled={isRequestingPermission}
        >
          {isRequestingPermission
            ? <LoaderCircle className="spin" size={14} />
            : <Bell size={14} />}
          Enable alerts
        </button>
      )}
      {historyError && (
        <button
          type="button"
          className="button button-quiet button-small browser-reminder-retry"
          onClick={() => setRetryCount((current) => current + 1)}
        >
          <RotateCw size={14} /> Retry
        </button>
      )}
    </section>
  );
}

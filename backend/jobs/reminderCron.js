const cron = require('node-cron');
const Reminder = require('../models/Reminder');
const { sendHerbalReminderEmail } = require('../services/emailService');

let reminderJob;
let jobIsRunning = false;

const formatTime = (date) =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

const startReminderCron = () => {
  if (reminderJob) {
    return reminderJob;
  }

  reminderJob = cron.schedule('* * * * *', async () => {
    if (jobIsRunning) {
      return;
    }

    jobIsRunning = true;
    const now = new Date();
    const scheduledTime = formatTime(now);

    try {
      await Reminder.updateMany(
        { isActive: true, endDate: { $lt: now } },
        { $set: { isActive: false } }
      );

      const reminders = await Reminder.find({
        isActive: true,
        reminderTimes: scheduledTime,
      }).populate('userId', 'name email');

      await Promise.all(
        reminders.map(async (reminder) => {
          if (!reminder.userId || !reminder.userId.email) {
            console.error(
              `Skipping reminder ${reminder._id}: user or email is unavailable.`
            );
            return;
          }

          try {
            const result = await sendHerbalReminderEmail({
              to: reminder.userId.email,
              userName: reminder.userId.name,
              herbName: reminder.herbName,
              illness: reminder.illness,
              dosageQuantity: reminder.dosageQuantity,
              usageInstructions: reminder.usageInstructions,
              scheduledTime,
            });

            if (result && result.skipped) {
              console.warn(
                `Email delivery skipped for reminder ${reminder._id}.`
              );
            }
          } catch (error) {
            const errorMessage =
              error instanceof Error ? error.message : String(error);
            if (
              error?.code === 'EAUTH' ||
              /application-specific password required|invalid login/i.test(errorMessage)
            ) {
              console.error(
                `Reminder ${reminder._id} email authentication failed. Set EMAIL_PASS to a valid Gmail App Password and restart the backend.`
              );
            } else {
              console.error(`Failed to send reminder ${reminder._id}:`, errorMessage);
            }
          }
        })
      );
    } catch (error) {
      console.error(
        'Reminder cron job failed:',
        error instanceof Error ? error.message : error
      );
    } finally {
      jobIsRunning = false;
    }
  });

  console.log('HerbaScan reminder scheduler started (runs every minute).');
  return reminderJob;
};

module.exports = { startReminderCron };
const nodemailer = require('nodemailer');

const emailUser = (process.env.EMAIL_USER || '').trim();
const emailPass = (process.env.EMAIL_PASS || '').replace(/\s/g, '');
const isPlaceholder = (value) =>
  !value || /(your_|placeholder|example\.com|change.?me)/i.test(value);

const emailConfigured = !isPlaceholder(emailUser) && !isPlaceholder(emailPass);
const transporter = emailConfigured
  ? nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: emailUser,
        pass: emailPass,
      },
    })
  : null;

if (!emailConfigured) {
  console.warn(
    'Email reminders are disabled. Configure EMAIL_USER and EMAIL_PASS with valid Gmail credentials.'
  );
} else if (!/^[A-Za-z0-9]{16}$/.test(emailPass)) {
  console.warn(
    'EMAIL_PASS does not match the usual 16-character Gmail App Password format. Confirm it is an App Password, not your Gmail account password.'
  );
}

const escapeHtml = (value) =>
  String(value || '').replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });

const sendHerbalReminderEmail = async ({
  to,
  userName,
  herbName,
  illness,
  dosageQuantity,
  usageInstructions,
  scheduledTime,
}) => {
  if (!transporter) {
    return { sent: false, skipped: true };
  }

  const name = userName || 'there';
  const time = scheduledTime || 'your scheduled time';
  const text = [
    `Hello ${name},`,
    '',
    `This is your HerbaScan reminder for ${herbName} (${illness}).`,
    `Scheduled time: ${time}`,
    `Quantity: ${dosageQuantity}`,
    `Instructions: ${usageInstructions}`,
    '',
    'This reminder is not medical advice. Follow guidance from a qualified clinician.',
  ].join('\n');
  const html = `<!doctype html>
<html>
  <body>
    <h2>HerbaScan reminder</h2>
    <p>Hello ${escapeHtml(name)},</p>
    <p>This is your reminder for <strong>${escapeHtml(herbName)}</strong> (${escapeHtml(illness)}).</p>
    <p><strong>Scheduled time:</strong> ${escapeHtml(time)}</p>
    <p><strong>Quantity:</strong> ${escapeHtml(dosageQuantity)}</p>
    <p><strong>Instructions:</strong> ${escapeHtml(usageInstructions)}</p>
    <p>This reminder is not medical advice. Follow guidance from a qualified clinician.</p>
  </body>
</html>`;

  return transporter.sendMail({
    from: emailUser,
    to,
    subject: 'Your HerbaScan reminder',
    text,
    html,
  });
};

module.exports = { sendHerbalReminderEmail };
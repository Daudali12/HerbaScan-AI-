const sgMail = require('@sendgrid/mail');

const sendGridApiKey = (process.env.SENDGRID_API_KEY || '').trim();
const sendGridFromEmail = (process.env.SENDGRID_FROM_EMAIL || '').trim();
const isPlaceholder = (value) =>
  !value || /(your_|placeholder|example\.com|change.?me)/i.test(value);
const emailAddressPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emailConfigured =
  !isPlaceholder(sendGridApiKey) &&
  !isPlaceholder(sendGridFromEmail) &&
  emailAddressPattern.test(sendGridFromEmail);

if (emailConfigured) {
  sgMail.setApiKey(sendGridApiKey);
} else {
  console.warn(
    'Email reminders are disabled. Configure SENDGRID_API_KEY and SENDGRID_FROM_EMAIL with a SendGrid API key and authenticated sender.'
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
  if (!emailConfigured) {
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

  const [response] = await sgMail.send({
    from: sendGridFromEmail,
    to,
    subject: 'Your HerbaScan reminder',
    text,
    html,
  });

  if (!Number.isInteger(response?.statusCode) || response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error('SendGrid did not accept the reminder email.');
  }

  return { sent: true, statusCode: response.statusCode };
};

module.exports = { sendHerbalReminderEmail };

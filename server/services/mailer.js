const nodemailer = require("nodemailer");

function getTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth: { user, pass },
  });
}

async function sendStudioEmail({ subject, replyTo, html, text }) {
  const to = process.env.OWNER_EMAIL || "jeekohema1710@gmail.com";
  const transporter = getTransporter();
  if (!transporter) {
    return {
      sent: false,
      mode: "stored_only",
      reason: "SMTP_PASS not configured in .env — record saved safely in server/data/",
    };
  }
  await transporter.sendMail({
    from: `"越南越愛 Studio" <${process.env.SMTP_USER}>`,
    to,
    replyTo,
    subject,
    text,
    html,
  });
  return { sent: true, mode: "smtp", to };
}

module.exports = { sendStudioEmail };

const express = require("express");
const { readCollection, appendRecord } = require("../services/store");
const { sendStudioEmail } = require("../services/mailer");

const router = express.Router();

router.get("/", (_req, res) => {
  res.json({ ok: true, count: readCollection("messages").length, items: readCollection("messages") });
});

router.post("/", async (req, res) => {
  const { name, email, message, lang } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: "Please fill in Name, Email, and Message." });
  }
  const record = {
    id: `MSG-${Date.now().toString(36).toUpperCase()}`,
    name: String(name).trim().slice(0, 120),
    email: String(email).trim().slice(0, 160),
    message: String(message).trim().slice(0, 3000),
    lang: lang || "en",
    createdAt: new Date().toISOString(),
  };

  appendRecord("messages", record);

  let mailStatus = { sent: false, mode: "stored_only" };
  try {
    mailStatus = await sendStudioEmail({
      subject: `[越南越愛 Contact] New message from ${record.name}`,
      replyTo: record.email,
      text: `Name: ${record.name}\nEmail: ${record.email}\n\n${record.message}`,
      html: `<h3>New Contact Message (${record.id})</h3><p><b>Name:</b> ${record.name}</p><p><b>Email:</b> ${record.email}</p><p><b>Message:</b><br/>${record.message.replace(/\n/g, "<br/>")}</p>`,
    });
  } catch (err) {
    mailStatus = { sent: false, mode: "smtp_error", error: err.message };
  }

  res.status(201).json({ ok: true, record, mail: mailStatus });
});

module.exports = router;

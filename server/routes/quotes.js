const express = require("express");
const { readCollection, appendRecord } = require("../services/store");
const { sendStudioEmail } = require("../services/mailer");

const router = express.Router();

router.get("/", (_req, res) => {
  const items = readCollection("quotes");
  res.json({ ok: true, count: items.length, items });
});

router.post("/", async (req, res) => {
  const { name, email, service, budget, timeline, brief, lang } = req.body || {};
  if (!name || !email || !service) {
    return res.status(400).json({ ok: false, error: "Name, email, and service package are required." });
  }

  const quote = {
    id: `QT-${Date.now().toString(36).toUpperCase()}`,
    status: "new",
    name: String(name).trim().slice(0, 120),
    email: String(email).trim().slice(0, 160),
    service: String(service).trim().slice(0, 140),
    budget: String(budget || "Flexible").trim().slice(0, 80),
    timeline: String(timeline || "Flexible").trim().slice(0, 80),
    brief: String(brief || "").trim().slice(0, 3000),
    lang: lang || "en",
    createdAt: new Date().toISOString(),
  };

  appendRecord("quotes", quote);

  let mailStatus = { sent: false, mode: "stored_only" };
  try {
    mailStatus = await sendStudioEmail({
      subject: `[越南越愛 Quotation ${quote.id}] ${quote.service} — ${quote.name}`,
      replyTo: quote.email,
      text: `Quote ID: ${quote.id}\nClient: ${quote.name} (${quote.email})\nService: ${quote.service}\nBudget: ${quote.budget}\nTimeline: ${quote.timeline}\n\nBrief:\n${quote.brief}`,
      html: `<h3>New Quotation Request: ${quote.id}</h3><p><b>Client:</b> ${quote.name} (${quote.email})</p><p><b>Service:</b> ${quote.service}<br/><b>Budget:</b> ${quote.budget}<br/><b>Timeline:</b> ${quote.timeline}</p><p><b>Brief:</b><br/>${quote.brief.replace(/\n/g, "<br/>")}</p>`,
    });
  } catch (err) {
    mailStatus = { sent: false, mode: "smtp_error", error: err.message };
  }

  res.status(201).json({ ok: true, quote, mail: mailStatus });
});

module.exports = router;

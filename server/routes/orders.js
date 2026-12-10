const express = require("express");
const { readCollection, appendRecord } = require("../services/store");
const { sendStudioEmail } = require("../services/mailer");

const router = express.Router();

const CATALOG = {
  "merch-tote": { title: "Canvas Tote", price: 34.99 },
  "merch-badana": { title: "Silk Badana Scarf", price: 24.99 },
  "merch-tshirt": { title: "Oversized Cotton T-Shirt", price: 44.99 },
  "merch-keychain": { title: "Acrylic Keychain Set", price: 18.99 },
  "merch-stickers": { title: "Meme Sticker Pack", price: 12.99 },
  "merch-blindbox": { title: "3D Vinyl Blindbox & Beaded Phone Charm", price: 29.99 },
};

router.get("/", (_req, res) => {
  const items = readCollection("orders");
  res.json({ ok: true, count: items.length, items });
});

router.post("/", async (req, res) => {
  const { customer, items, note, lang } = req.body || {};
  if (!customer || !customer.name || !customer.email || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ ok: false, error: "Customer name, email, and at least one item are required." });
  }

  const normalizedItems = [];
  let subtotal = 0;
  for (const raw of items) {
    const product = CATALOG[raw.id];
    const qty = Math.max(1, Math.min(99, parseInt(raw.qty, 10) || 1));
    if (!product) continue;
    const lineTotal = Number((product.price * qty).toFixed(2));
    subtotal += lineTotal;
    normalizedItems.push({
      id: raw.id,
      title: product.title,
      unitPrice: product.price,
      qty,
      lineTotal,
    });
  }

  if (normalizedItems.length === 0) {
    return res.status(400).json({ ok: false, error: "No valid catalog items found in order." });
  }

  const order = {
    id: `VNVY-${Date.now().toString(36).toUpperCase()}`,
    status: "pending_confirmation",
    customer: {
      name: String(customer.name).trim().slice(0, 120),
      email: String(customer.email).trim().slice(0, 160),
      phone: String(customer.phone || "").trim().slice(0, 40),
      address: String(customer.address || "").trim().slice(0, 300),
    },
    items: normalizedItems,
    subtotal: Number(subtotal.toFixed(2)),
    currency: "USD",
    note: String(note || "").trim().slice(0, 1000),
    lang: lang || "en",
    createdAt: new Date().toISOString(),
  };

  appendRecord("orders", order);

  let mailStatus = { sent: false, mode: "stored_only" };
  try {
    const lines = order.items.map((i) => `- ${i.title} x${i.qty} ($${i.lineTotal.toFixed(2)})`).join("\n");
    mailStatus = await sendStudioEmail({
      subject: `[越南越愛 Order ${order.id}] $${order.subtotal.toFixed(2)} — ${order.customer.name}`,
      replyTo: order.customer.email,
      text: `Order ID: ${order.id}\nCustomer: ${order.customer.name} (${order.customer.email})\nPhone: ${order.customer.phone}\nAddress: ${order.customer.address}\n\nItems:\n${lines}\n\nSubtotal: $${order.subtotal.toFixed(2)}\nNote: ${order.note}`,
      html: `<h3>New Merchandise Order: ${order.id}</h3><p><b>Customer:</b> ${order.customer.name} (${order.customer.email})</p><p><b>Phone:</b> ${order.customer.phone || "—"}<br/><b>Address:</b> ${order.customer.address || "—"}</p><ul>${order.items.map((i) => `<li>${i.title} × ${i.qty} — <b>$${i.lineTotal.toFixed(2)}</b></li>`).join("")}</ul><p><b>Subtotal: $${order.subtotal.toFixed(2)} USD</b></p><p><b>Note:</b> ${order.note || "—"}</p>`,
    });
  } catch (err) {
    mailStatus = { sent: false, mode: "smtp_error", error: err.message };
  }

  res.status(201).json({ ok: true, order, mail: mailStatus });
});

module.exports = router;

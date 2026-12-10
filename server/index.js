require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");

const contactRouter = require("./routes/contact");
const ordersRouter = require("./routes/orders");
const quotesRouter = require("./routes/quotes");
const portfolioRouter = require("./routes/portfolio");

const app = express();
const PORT = Number(process.env.PORT || 3001);
const ROOT_DIR = path.join(__dirname, "..");

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "越南越愛 Studio Backend",
    smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
    ownerEmail: process.env.OWNER_EMAIL || "jeekohema1710@gmail.com",
    timestamp: new Date().toISOString(),
  });
});

// Modular REST API routes
app.use("/api/contact", contactRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/quotes", quotesRouter);
app.use("/api/portfolio", portfolioRouter);

// Serve static frontend files cleanly from project root
app.use(express.static(ROOT_DIR));

app.listen(PORT, () => {
  console.log(`越南越愛 Full-Stack Server running at http://localhost:${PORT}`);
});

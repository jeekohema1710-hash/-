const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const PORTFOLIO_DIR = path.join(__dirname, "..", "..", "img", "portfolio");

function classifySpread(filename) {
  if (/Portfolio-A-03/i.test(filename)) return ["portfolio", "cv"];
  if (/Portfolio-A-01/i.test(filename)) return ["portfolio"];
  if (/Portfolio-C-1[1-5]|Portfolio-C-20/i.test(filename)) return ["portfolio", "photography"];
  if (/Portfolio-B-1[3-9]|Portfolio-B-20|Portfolio-C-0[1-9]|Portfolio-C-10/i.test(filename)) return ["portfolio", "design"];
  return ["portfolio", "illustration"];
}

router.get("/", (req, res) => {
  const section = String(req.query.section || "all").toLowerCase();
  if (!fs.existsSync(PORTFOLIO_DIR)) {
    return res.json({ ok: true, count: 0, spreads: [] });
  }
  const files = fs
    .readdirSync(PORTFOLIO_DIR)
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const spreads = files
    .map((file, index) => ({
      index: index + 1,
      file,
      url: `./img/portfolio/${file}`,
      sections: classifySpread(file),
    }))
    .filter((item) => section === "all" || item.sections.includes(section));

  res.json({ ok: true, count: spreads.length, spreads });
});

module.exports = router;

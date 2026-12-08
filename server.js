require("dotenv").config();

const express = require("express");
const path = require("path");
const fs = require("fs");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(__dirname, "data");
const VISITOR_FILE = path.join(DATA_DIR, "visitors.jsonl");

fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(VISITOR_FILE)) fs.writeFileSync(VISITOR_FILE, "");

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "https://cdn.jsdelivr.net"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https:"]
    }
  }
}));
app.use(express.json({ limit: "20kb" }));
app.use("/api", rateLimit({ windowMs: 60 * 1000, limit: 100, standardHeaders: true, legacyHeaders: false }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "online", platform: "WEALTH EXCHANGE", timestamp: new Date().toISOString() });
});

// MMP integration is deliberately disabled until an authorized API and schema are supplied.
app.get("/api/myanmar/mmp", async (_req, res) => {
  const apiUrl = process.env.MMP_API_URL;
  const apiKey = process.env.MMP_API_KEY;
  if (!apiUrl || !apiKey) {
    return res.status(503).json({
      status: "unavailable",
      source: "Myanmar Market Price (MMP)",
      message: "Authorized MMP API access has not been configured.",
      prices: [],
      lastUpdated: null
    });
  }

  try {
    const response = await fetch(apiUrl, {
      headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" },
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error(`MMP provider returned HTTP ${response.status}`);
    const data = await response.json();
    // Map this response only after the authorized provider schema is documented.
    res.json({ status: "provider_connected", source: "Myanmar Market Price (MMP)", data });
  } catch (error) {
    console.error("MMP integration error:", error.message);
    res.status(502).json({ status: "error", source: "Myanmar Market Price (MMP)", message: "Unable to retrieve MMP data.", prices: [] });
  }
});

// CBM official reference rates are kept separate from MMP local buy/sell prices.
app.get("/api/myanmar/cbm", async (_req, res) => {
  try {
    const response = await fetch("https://forex.cbm.gov.mm/api/latest", { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`CBM returned HTTP ${response.status}`);
    const data = await response.json();
    res.json({ status: "success", source: "Central Bank of Myanmar", rateType: "official_reference", data });
  } catch (error) {
    console.error("CBM integration error:", error.message);
    res.status(502).json({ status: "error", source: "Central Bank of Myanmar", message: "Reference rates are currently unavailable." });
  }
});

app.post("/api/analytics/visit", (req, res) => {
  try {
    const page = String(req.body.page || "/").slice(0, 200);
    const visitorId = String(req.body.visitorId || "").slice(0, 100);
    if (!visitorId) return res.status(400).json({ error: "Visitor ID required" });
    const record = { visitorId, page, timestamp: new Date().toISOString() };
    fs.appendFileSync(VISITOR_FILE, JSON.stringify(record) + "\n");
    res.json({ status: "recorded" });
  } catch (error) {
    console.error("Analytics error:", error.message);
    res.status(500).json({ error: "Analytics recording failed" });
  }
});

app.get("/api/analytics/summary", (_req, res) => {
  try {
    const lines = fs.readFileSync(VISITOR_FILE, "utf8").split("\n").filter(Boolean);
    const visitors = new Set();
    for (const line of lines) {
      try { visitors.add(JSON.parse(line).visitorId); } catch { /* Ignore malformed historical lines. */ }
    }
    res.json({ totalViews: lines.length, uniqueVisitors: visitors.size });
  } catch (error) {
    console.error("Analytics summary error:", error.message);
    res.status(500).json({ error: "Unable to calculate analytics" });
  }
});

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log("-----------------------------------");
  console.log("WEALTH EXCHANGE");
  console.log("Global Financial Intelligence");
  console.log(`Server: http://localhost:${PORT}`);
  console.log("-----------------------------------");
});

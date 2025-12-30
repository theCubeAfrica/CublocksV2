// server.js
const express = require("express");
const fs = require("fs");
const path = require("path");
const basicAuth = require("basic-auth");

const app = express();
const PORT = process.env.PORT || 3000;
const LOG_FILE = path.join(__dirname, "telemetry-events.jsonl");

// Middleware
app.use(express.json({ limit: "10mb" })); // Support larger payloads if needed
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use("/public", express.static(path.join(__dirname, "public")));

// === BASIC AUTH FOR DASHBOARD ===
// CHANGE THESE CREDENTIALS!
const DASHBOARD_USER = "admin";
const DASHBOARD_PASS = "cublocks2025"; // ← CHANGE THIS PASSWORD!

const auth = (req, res, next) => {
  const user = basicAuth(req);
  if (!user || user.name !== DASHBOARD_USER || user.pass !== DASHBOARD_PASS) {
    res.set("WWW-Authenticate", 'Basic realm="Cublocks Telemetry Dashboard"');
    return res.status(401).send("Access denied");
  }
  next();
};

// Helper: Convert timestamp to user's local time
function formatLocalTime(timestamp, userTimezone = 0) {
  const date = new Date(timestamp);
  const utc = date.getTime() + date.getTimezoneOffset() * 60000;
  const local = new Date(utc + userTimezone * 60000);
  return local.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

// Load and parse all events (newest first)
function getEvents() {
  if (!fs.existsSync(LOG_FILE)) return [];
  const content = fs.readFileSync(LOG_FILE, "utf-8");
  if (!content.trim()) return [];

  const lines = content.trim().split("\n");
  const events = lines
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch (e) {
        console.warn("Bad line in log:", line);
        return null;
      }
    })
    .filter((e) => e !== null);

  return events.reverse(); // newest first
}

// === TELEMETRY ENDPOINTS ===

// Connectivity check (your Electron client uses this)
app.get("/", (req, res) => {
  res.status(200).send("Telemetry server is online");
  console.log(`[${new Date().toISOString()}] CONNECTIVITY CHECK (GET /)`);
});

// Receive events
app.post("/", (req, res) => {
  const event = req.body;

  if (!event || Object.keys(event).length === 0) {
    return res.status(400).send("Empty payload");
  }

  const timestamp = new Date().toISOString();
  const shortID = event.clientID
    ? event.clientID.slice(0, 8) + "..."
    : "unknown";
  const project = event.projectName || "N/A";

  console.log(
    `[${timestamp}] EVENT: ${
      event.name || "unknown"
    } | Client: ${shortID} | Project: ${project}`
  );

  const jsonLine = JSON.stringify(event) + "\n";
  fs.appendFile(LOG_FILE, jsonLine, (err) => {
    if (err) console.error("Failed to save event:", err);
  });

  res.status(200).send("OK");
});

// === DASHBOARD ===
app.get("/dashboard", auth, (req, res) => {
  const events = getEvents();

  // Stats
  const uniqueUsers = new Set(events.map((e) => e.clientID)).size;
  const appOpens = events.filter((e) => e.name === "app::open").length;
  const appCloses = events.filter((e) => e.name === "app::close").length;
  const projectLoads = events.filter((e) => e.name === "project::load").length;

  // Daily Active Users (last 30 days)
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const recentOpens = events.filter(
    (e) => e.timestamp >= thirtyDaysAgo && e.name === "app::open"
  );

  const dailyMap = {};
  recentOpens.forEach((e) => {
    const date = new Date(e.timestamp).toISOString().split("T")[0];
    dailyMap[date] = dailyMap[date] || new Set();
    dailyMap[date].add(e.clientID);
  });

  const chartData = Object.keys(dailyMap)
    .map((date) => ({ date, count: dailyMap[date].size }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Recent events
  const recentEvents = events.slice(0, 25).map((e) => ({
    ...e,
    timeUTC: new Date(e.timestamp).toISOString().slice(0, 19).replace("T", " "),
    timeLocal: formatLocalTime(e.timestamp, e.userTimezone || 0),
    shortID: e.clientID ? e.clientID.slice(0, 8) + "..." : "-",
  }));

  // Top events
  const eventCount = {};
  events.forEach((e) => (eventCount[e.name] = (eventCount[e.name] || 0) + 1));
  const topEvents = Object.entries(eventCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  res.render("dashboard", {
    stats: {
      totalEvents: events.length,
      uniqueUsers,
      appOpens,
      appCloses,
      projectLoads,
      firstEvent: events.length
        ? new Date(events[events.length - 1].timestamp).toLocaleDateString()
        : "-",
      lastEvent: events.length
        ? new Date(events[0].timestamp).toLocaleDateString()
        : "-",
    },
    recent: recentEvents,
    chartData: JSON.stringify(chartData), // Safe for EJS
    topEvents,
  });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log("\n🚀 Cublocks Telemetry Server + Dashboard is LIVE!");
  console.log(`   • Receiver:  POST https://yourdomain.com/`);
  console.log(`   • Dashboard: https://yourdomain.com/dashboard`);
  console.log(`     Login: admin / cublocks2025  ← CHANGE THIS PASSWORD!`);
  console.log(`   • Log file:  ${LOG_FILE}\n`);
});

// server.js
const express = require("express");
const fs = require("fs");
const path = require("path");
const basicAuth = require("basic-auth");

const app = express();
const PORT = process.env.PORT || 3000;
const LOG_FILE = path.join(__dirname, "telemetry-events.jsonl");

// Middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use("/public", express.static(path.join(__dirname, "public")));

// === BASIC AUTH FOR DASHBOARD ===
const DASHBOARD_USER = "admin";
const DASHBOARD_PASS = "cublocks2025"; // ← CHANGE THIS!

const auth = (req, res, next) => {
  const user = basicAuth(req);
  if (!user || user.name !== DASHBOARD_USER || user.pass !== DASHBOARD_PASS) {
    res.set("WWW-Authenticate", 'Basic realm="Cublocks Telemetry Dashboard"');
    return res.status(401).send("Access denied");
  }
  next();
};

// Helper: Format local time (used in server, not in template)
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

// Load and parse events (newest first)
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
app.get("/", (req, res) => {
  res.status(200).send("Telemetry server is online");
  console.log(`[${new Date().toISOString()}] CONNECTIVITY CHECK (GET /)`);
});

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
  let events = getEvents();

  // Filters
  const range = req.query.range || "1-25";
  const fromDate = req.query.from ? new Date(req.query.from) : null;
  const toDate = req.query.to ? new Date(req.query.to) : null;

  // Date range filter
  if (fromDate || toDate) {
    events = events.filter((e) => {
      const ts = e.timestamp;
      if (fromDate && ts < new Date(fromDate.setHours(0, 0, 0, 0)))
        return false;
      if (toDate && ts > new Date(toDate.setHours(23, 59, 59, 999)))
        return false;
      return true;
    });
  }

  // Entry ranges
  const ranges = [
    { label: "1–25", min: 1, max: 25 },
    { label: "26–100", min: 26, max: 100 },
    { label: "101–500", min: 101, max: 500 },
    { label: "501–1000", min: 501, max: 1000 },
    { label: "1001+", min: 1001, max: Infinity },
  ];

  const selectedRange = ranges.find((r) => r.label === range) || ranges[0];
  const filteredEvents = events.slice(
    selectedRange.min - 1,
    selectedRange.max === Infinity ? undefined : selectedRange.max
  );

  // Pre-format times for recent events
  const recentEvents = filteredEvents.map((e) => ({
    ...e,
    timeUTC: new Date(e.timestamp).toISOString().slice(0, 19).replace("T", " "),
    timeLocal: formatLocalTime(e.timestamp, e.userTimezone || 0),
    shortID: e.clientID ? e.clientID.slice(0, 8) + "..." : "-",
  }));

  // Stats from ALL events
  const allEvents = getEvents();
  const uniqueUsers = new Set(allEvents.map((e) => e.clientID)).size;
  const appOpens = allEvents.filter((e) => e.name === "app::open").length;
  const appCloses = allEvents.filter((e) => e.name === "app::close").length;
  const projectLoads = allEvents.filter(
    (e) => e.name === "project::load"
  ).length;

  // Currently Online (7-day window)
  const latestEventPerUser = new Map();
  allEvents.forEach((event) => {
    if (event.name === "app::open" || event.name === "app::close") {
      const current = latestEventPerUser.get(event.clientID);
      if (!current || event.timestamp > current.timestamp) {
        latestEventPerUser.set(event.clientID, event);
      }
    }
  });

  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const currentlyOnline = Array.from(latestEventPerUser.entries())
    .filter(([_, e]) => e.name === "app::open" && e.timestamp >= oneWeekAgo)
    .map(([clientID, e]) => ({
      clientID: clientID.slice(0, 8) + "...",
      fullClientID: clientID,
      since: new Date(e.timestamp).toLocaleString(),
      platform: e.platform.split(",")[0],
      version: e.version || "unknown",
    }))
    .sort((a, b) => b.sinceTimestamp - a.sinceTimestamp || 0);

  // Daily Active Users
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const recentOpens = allEvents.filter(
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

  // Top events
  const eventCount = {};
  allEvents.forEach(
    (e) => (eventCount[e.name] = (eventCount[e.name] || 0) + 1)
  );
  const topEvents = Object.entries(eventCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  res.render("dashboard", {
    stats: {
      totalEvents: allEvents.length,
      uniqueUsers,
      appOpens,
      appCloses,
      projectLoads,
      firstEvent: allEvents.length
        ? new Date(
            allEvents[allEvents.length - 1].timestamp
          ).toLocaleDateString()
        : "-",
      lastEvent: allEvents.length
        ? new Date(allEvents[0].timestamp).toLocaleDateString()
        : "-",
    },
    recent: recentEvents,
    currentlyOnline,
    onlineCount: currentlyOnline.length,
    chartData: JSON.stringify(chartData),
    topEvents,
    filters: {
      ranges,
      selectedRange: selectedRange.label,
      fromDate: req.query.from || "",
      toDate: req.query.to || "",
    },
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("\n🚀 Cublocks Telemetry Server + Dashboard is LIVE!");
  console.log(`   • Receiver:  POST http://localhost:${PORT}/`);
  console.log(`   • Dashboard: http://localhost:${PORT}/dashboard`);
  console.log(`     Login: admin / cublocks2025  ← CHANGE THIS PASSWORD!`);
  console.log(`   • Log file:  ${LOG_FILE}\n`);
});

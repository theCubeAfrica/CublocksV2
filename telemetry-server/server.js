// server.js
const express = require("express");
const fs = require("fs");
const path = require("path");
const basicAuth = require("basic-auth");

const app = express();
const PORT = process.env.PORT || 3000;
const LOG_FILE = path.join(__dirname, "telemetry-events.jsonl");

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use("/public", express.static(path.join(__dirname, "public")));

// BASIC AUTH - CHANGE PASSWORD!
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

// Helper: Local time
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

// Load events
function getEvents() {
  if (!fs.existsSync(LOG_FILE)) return [];
  const content = fs.readFileSync(LOG_FILE, "utf-8");
  if (!content.trim()) return [];
  return content
    .trim()
    .split("\n")
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    })
    .filter((e) => e !== null)
    .reverse();
}

// TELEMETRY
app.get("/", (req, res) => res.status(200).send("Telemetry server is online"));

app.post("/", (req, res) => {
  const event = req.body;
  if (!event || Object.keys(event).length === 0)
    return res.status(400).send("Empty payload");

  console.log(
    `[${new Date().toISOString()}] EVENT: ${
      event.name || "unknown"
    } | Client: ${event.clientID?.slice(0, 8) || "unknown"}...`
  );

  fs.appendFile(LOG_FILE, JSON.stringify(event) + "\n", (err) => {
    if (err) console.error("Save error:", err);
  });
  res.status(200).send("OK");
});

// CSV EXPORT
app.get("/export-csv", auth, (req, res) => {
  let events = getEvents();
  const from = req.query.from ? new Date(req.query.from) : null;
  const to = req.query.to ? new Date(req.query.to) : null;

  if (from || to) {
    events = events.filter((e) => {
      const ts = e.timestamp;
      if (from && ts < new Date(from.setHours(0, 0, 0, 0))) return false;
      if (to && ts > new Date(to.setHours(23, 59, 59, 999))) return false;
      return true;
    });
  }

  const headers = [
    "Timestamp (UTC)",
    "Local Time",
    "Client ID",
    "Event Name",
    "Project Name",
    "Platform",
    "Version",
    "User Timezone",
  ];
  const rows = events.map((e) => [
    new Date(e.timestamp).toISOString(),
    formatLocalTime(e.timestamp, e.userTimezone || 0),
    e.clientID || "",
    e.name || "",
    e.projectName || "",
    e.platform || "",
    e.version || "",
    e.userTimezone || "",
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((f) => `"${(f + "").replace(/"/g, '""')}"`).join(","))
    .join("\n");

  res.header("Content-Type", "text/csv");
  res.attachment(
    `cublocks-telemetry-${new Date().toISOString().slice(0, 10)}.csv`
  );
  res.send(csv);
});

// DASHBOARD
app.get("/dashboard", auth, (req, res) => {
  let events = getEvents();

  const range = req.query.range || "1-25";
  const from = req.query.from ? new Date(req.query.from) : null;
  const to = req.query.to ? new Date(req.query.to) : null;

  if (from || to) {
    events = events.filter((e) => {
      const ts = e.timestamp;
      if (from && ts < new Date(from.setHours(0, 0, 0, 0))) return false;
      if (to && ts > new Date(to.setHours(23, 59, 59, 999))) return false;
      return true;
    });
  }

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

  const recentEvents = filteredEvents.map((e) => ({
    ...e,
    timeUTC: new Date(e.timestamp).toISOString().slice(0, 19).replace("T", " "),
    timeLocal: formatLocalTime(e.timestamp, e.userTimezone || 0),
    shortID: e.clientID ? e.clientID.slice(0, 8) + "..." : "-",
  }));

  const allEvents = getEvents();

  // Stats
  const uniqueUsers = new Set(allEvents.map((e) => e.clientID)).size;
  const appOpens = allEvents.filter((e) => e.name === "app::open").length;
  const appCloses = allEvents.filter((e) => e.name === "app::close").length;
  const projectLoads = allEvents.filter(
    (e) => e.name === "project::load"
  ).length;

  // Currently Online (7 days)
  const latestEventPerUser = new Map();
  allEvents.forEach((e) => {
    if (e.name === "app::open" || e.name === "app::close") {
      const cur = latestEventPerUser.get(e.clientID);
      if (!cur || e.timestamp > cur.timestamp)
        latestEventPerUser.set(e.clientID, e);
    }
  });
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const currentlyOnline = Array.from(latestEventPerUser.entries())
    .filter(([_, e]) => e.name === "app::open" && e.timestamp >= oneWeekAgo)
    .map(([id, e]) => ({
      clientID: id.slice(0, 8) + "...",
      fullClientID: id,
      since: new Date(e.timestamp).toLocaleString(),
      platform: e.platform.split(",")[0],
      version: e.version || "unknown",
    }));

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

  // Top Events
  const eventCount = {};
  allEvents.forEach(
    (e) => (eventCount[e.name] = (eventCount[e.name] || 0) + 1)
  );
  const topEvents = Object.entries(eventCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  // === ANALYTICS ===
  // Session duration
  const sessions = [];
  const openMap = new Map();
  allEvents.forEach((e) => {
    if (e.name === "app::open") openMap.set(e.clientID, e.timestamp);
    else if (e.name === "app::close" && openMap.has(e.clientID)) {
      const durationMin = (e.timestamp - openMap.get(e.clientID)) / 60000;
      if (durationMin > 0 && durationMin < 10080)
        sessions.push(Math.round(durationMin));
      openMap.delete(e.clientID);
    }
  });
  const avgSessionMin =
    sessions.length > 0
      ? Math.round(sessions.reduce((a, b) => a + b, 0) / sessions.length)
      : 0;

  // Most active users
  const userActivity = {};
  allEvents.forEach((e) => {
    if (e.clientID)
      userActivity[e.clientID] = (userActivity[e.clientID] || 0) + 1;
  });
  const topUsers = Object.entries(userActivity)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([id, count]) => ({ id: id.slice(0, 8) + "...", count }));

  // Platforms & Versions
  const platformCount = {};
  const versionCount = {};
  allEvents.forEach((e) => {
    if (e.platform)
      platformCount[e.platform.split(",")[0]] =
        (platformCount[e.platform.split(",")[0]] || 0) + 1;
    if (e.version) versionCount[e.version] = (versionCount[e.version] || 0) + 1;
  });
  const topPlatforms = Object.entries(platformCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const topVersions = Object.entries(versionCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  // Pie & Bar Chart Data
  const eventTypeData = topEvents.map(([name, count]) => ({
    label: name.replace("::", " → "),
    value: count,
  }));
  const platformPie = topPlatforms.map(([plat, count]) => ({
    label: plat,
    value: count,
  }));
  const versionBar = topVersions.map(([ver, count]) => ({
    label: ver,
    value: count,
  }));

  // Export URL
  const queryString = new URLSearchParams(req.query).toString();
  const exportUrl = `/export-csv${queryString ? "?" + queryString : ""}`;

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
    exportUrl,
    analytics: {
      avgSessionMin,
      totalSessions: sessions.length,
      topUsers,
      topPlatforms,
      topVersions,
    },
    chartExtras: {
      eventTypeData: JSON.stringify(eventTypeData),
      platformPie: JSON.stringify(platformPie),
      versionBar: JSON.stringify(versionBar),
    },
    filters: {
      ranges,
      selectedRange: selectedRange.label,
      fromDate: req.query.from || "",
      toDate: req.query.to || "",
    },
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("\n🚀 Cublocks Telemetry Dashboard is LIVE!");
  console.log(
    `   • Dashboard: http://localhost:${PORT}/dashboard (auto-refresh every 30s)`
  );
  console.log(`   • Export CSV: Available on dashboard`);
  console.log(`   • Change password in server.js!\n`);
});

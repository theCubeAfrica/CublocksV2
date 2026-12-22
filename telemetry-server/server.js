// server.js
const express = require("express");
const fs = require("fs");
const path = require("path");
const basicAuth = require("basic-auth");

const app = express();
const PORT = process.env.PORT || 3000;
// On a VPS behind nginx use HOST=127.0.0.1, so port 3000 is not open to the internet
const HOST = process.env.HOST || "0.0.0.0";
const LOG_FILE = process.env.DATA_FILE || path.join(__dirname, "telemetry-events.jsonl");

// Telemetry events are small; a low limit stops anyone filling the disk
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use("/public", express.static(path.join(__dirname, "public")));

// BASIC AUTH - credentials come from the environment, never from source code
// (this repository is public). Example:
//   DASHBOARD_USER=admin DASHBOARD_PASS='a-long-secret' npm start
const DASHBOARD_USER = process.env.DASHBOARD_USER || "admin";
const DASHBOARD_PASS = process.env.DASHBOARD_PASS;

if (!DASHBOARD_PASS) {
  console.warn(
    "⚠️  DASHBOARD_PASS is not set: the dashboard and CSV export are disabled."
  );
}

const auth = (req, res, next) => {
  if (!DASHBOARD_PASS) {
    return res.status(503).send("Dashboard disabled: DASHBOARD_PASS not set");
  }
  const user = basicAuth(req);
  if (!user || user.name !== DASHBOARD_USER || user.pass !== DASHBOARD_PASS) {
    res.set("WWW-Authenticate", 'Basic realm="Cublocks Telemetry Dashboard"');
    return res.status(401).send("Access denied");
  }
  next();
};

// Helper: the time on the user's own clock.
// userTimezone is JavaScript's getTimezoneOffset(): minutes BEHIND UTC, so
// Tanzania (UTC+3) sends -180. Local time = UTC - offset. It is then printed as
// UTC so the server's own time zone does not shift it again.
function formatLocalTime(timestamp, userTimezone = 0) {
  const offset = Number.isFinite(userTimezone) ? userTimezone : 0;
  const local = new Date(timestamp - offset * 60000);
  return local.toLocaleString("en-GB", {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

// --- Event checking ---------------------------------------------------------
// Anyone on the internet can POST to this server, so only real Cublocks events
// are stored. Anything else is refused (400) and never reaches the dashboard.
const KNOWN_EVENTS = new Set([
  "app::open",
  "app::close",
  "project::load",
  "project::save",
  "project::create",
  "project::upload",
]);
const MAX_TEXT = 200;
const cleanText = (v) =>
  typeof v === "string" ? v.slice(0, MAX_TEXT) : v == null ? "" : String(v).slice(0, MAX_TEXT);

function cleanEvent(e) {
  if (!e || typeof e !== "object" || Array.isArray(e)) return null;
  if (!KNOWN_EVENTS.has(e.name)) return null;
  if (typeof e.clientID !== "string" || !/^[A-Za-z0-9-]{8,64}$/.test(e.clientID)) return null;
  const ts = Number(e.timestamp);
  const earliest = Date.UTC(2024, 0, 1);
  // Events can arrive months late (sent after being offline), but not from the future
  if (!Number.isFinite(ts) || ts < earliest || ts > Date.now() + 24 * 60 * 60 * 1000) return null;

  // Keep only the fields Cublocks sends, with sensible sizes
  const metadata = {};
  if (e.metadata && typeof e.metadata === "object") {
    for (const [k, v] of Object.entries(e.metadata).slice(0, 20)) {
      if (Number.isFinite(v)) metadata[cleanText(k).slice(0, 40)] = v;
    }
  }
  const tz = Number(e.userTimezone);
  return {
    clientID: e.clientID,
    id: cleanText(e.id).slice(0, 64),
    name: e.name,
    platform: cleanText(e.platform),
    timestamp: ts,
    userTimezone: Number.isFinite(tz) && Math.abs(tz) <= 14 * 60 ? tz : 0,
    version: cleanText(e.version).slice(0, 40),
    projectName: cleanText(e.projectName),
    language: cleanText(e.language).slice(0, 20),
    metadata,
    receivedAt: Date.now(),
  };
}

// Load events
function loadEvents() {
  if (!fs.existsSync(LOG_FILE)) return [];
  try {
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
      .filter(
        (e) =>
          e !== null &&
          typeof e === "object" &&
          Number.isFinite(e.timestamp) &&
          // Also hides junk stored before events were checked
          KNOWN_EVENTS.has(e.name) &&
          typeof e.clientID === "string"
      )
      .reverse();
  } catch (err) {
    console.error("Error loading events:", err);
    return [];
  }
}

// JSON for embedding inside <script>: event names and platforms come from
// unauthenticated clients, so "</script>" in them must not end the tag.
const safeJson = (value) =>
  JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

// Apply filters
function applyFilters(events, from, to) {
  if (from || to) {
    events = events.filter((e) => {
      const ts = e.timestamp;
      if (from && ts < new Date(from.setHours(0, 0, 0, 0))) return false;
      if (to && ts > new Date(to.setHours(23, 59, 59, 999))) return false;
      return true;
    });
  }
  return events;
}

// Basic stats
function calculateBasicStats(allEvents) {
  const uniqueUsers = new Set(allEvents.map((e) => e.clientID)).size;
  const appOpens = allEvents.filter((e) => e.name === "app::open").length;
  const appCloses = allEvents.filter((e) => e.name === "app::close").length;
  const projectLoads = allEvents.filter(
    (e) => e.name === "project::load"
  ).length;
  return { uniqueUsers, appOpens, appCloses, projectLoads };
}

// Currently online
function calculateOnline(allEvents) {
  const latestEventPerUser = new Map();
  allEvents.forEach((e) => {
    if (e.name === "app::open" || e.name === "app::close") {
      const cur = latestEventPerUser.get(e.clientID);
      if (!cur || e.timestamp > cur.timestamp)
        latestEventPerUser.set(e.clientID, e);
    }
  });
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return Array.from(latestEventPerUser.entries())
    .filter(([_, e]) => e.name === "app::open" && e.timestamp >= oneWeekAgo)
    .map(([id, e]) => ({
      clientID: id.slice(0, 8) + "...",
      fullClientID: id,
      since: new Date(e.timestamp).toLocaleString(),
      platform: String(e.platform || "unknown").split(",")[0],
      version: e.version || "unknown",
    }));
}

// Daily active
function calculateDailyActive(allEvents) {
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
  return Object.keys(dailyMap)
    .map((date) => ({ date, count: dailyMap[date].size }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

// Top events
function calculateTopEvents(allEvents) {
  const eventCount = {};
  allEvents.forEach(
    (e) => (eventCount[e.name] = (eventCount[e.name] || 0) + 1)
  );
  return Object.entries(eventCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
}

// Analytics
function calculateAnalytics(allEvents) {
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

  // Platforms & Versions (unique users)
  const platformUsers = {};
  const versionUsers = {};
  allEvents.forEach((e) => {
    if (e.platform) {
      const plat = String(e.platform).split(",")[0];
      platformUsers[plat] = platformUsers[plat] || new Set();
      platformUsers[plat].add(e.clientID);
    }
    if (e.version) {
      versionUsers[e.version] = versionUsers[e.version] || new Set();
      versionUsers[e.version].add(e.clientID);
    }
  });

  const topPlatforms = Object.entries(platformUsers)
    .map(([plat, set]) => ({ platform: plat, users: set.size }))
    .sort((a, b) => b.users - a.users)
    .slice(0, 6);

  const topVersions = Object.entries(versionUsers)
    .map(([ver, set]) => ({ version: ver, users: set.size }))
    .sort((a, b) => b.users - a.users)
    .slice(0, 6);

  return {
    avgSessionMin,
    totalSessions: sessions.length,
    topUsers,
    topPlatforms,
    topVersions,
  };
}

// Retention (overall)
function calculateRetention(allEvents) {
  const firstOpen = {};
  const day1 = new Set();
  const day7 = new Set();
  const day30 = new Set();

  allEvents.forEach((e) => {
    if (e.name === "app::open") {
      const id = e.clientID;
      if (!firstOpen[id]) firstOpen[id] = e.timestamp;

      const daysSinceFirst = Math.floor(
        (e.timestamp - firstOpen[id]) / (24 * 60 * 60 * 1000)
      );
      if (daysSinceFirst === 1) day1.add(id);
      if (daysSinceFirst === 7) day7.add(id);
      if (daysSinceFirst === 30) day30.add(id);
    }
  });

  const cohortSize = Object.keys(firstOpen).length;
  return {
    cohortSize,
    day1: cohortSize ? Math.round((day1.size / cohortSize) * 100) : 0,
    day7: cohortSize ? Math.round((day7.size / cohortSize) * 100) : 0,
    day30: cohortSize ? Math.round((day30.size / cohortSize) * 100) : 0,
  };
}

// Cohort Retention Analysis
function calculateCohortRetention(allEvents) {
  const firstOpen = {};
  const cohorts = {};

  allEvents.forEach((e) => {
    if (e.name === "app::open") {
      const id = e.clientID;
      if (!firstOpen[id]) {
        const dt = new Date(e.timestamp);
        const weekStart = new Date(dt);
        weekStart.setDate(dt.getDate() - dt.getDay() + 1); // Monday
        const weekKey = weekStart.toISOString().slice(0, 10);
        cohorts[weekKey] = cohorts[weekKey] || {
          size: 0,
          day1: 0,
          day7: 0,
          day30: 0,
        };
        cohorts[weekKey].size++;
        firstOpen[id] = { timestamp: e.timestamp, week: weekKey };
      }

      if (firstOpen[id]) {
        const daysSinceFirst = Math.floor(
          (e.timestamp - firstOpen[id].timestamp) / (24 * 60 * 60 * 1000)
        );
        const week = firstOpen[id].week;
        if (daysSinceFirst === 1) cohorts[week].day1++;
        if (daysSinceFirst === 7) cohorts[week].day7++;
        if (daysSinceFirst === 30) cohorts[week].day30++;
      }
    }
  });

  return Object.entries(cohorts)
    .map(([week, data]) => ({
      week,
      size: data.size,
      day1: data.size ? Math.round((data.day1 / data.size) * 100) : 0,
      day7: data.size ? Math.round((data.day7 / data.size) * 100) : 0,
      day30: data.size ? Math.round((data.day30 / data.size) * 100) : 0,
    }))
    .sort((a, b) => b.week.localeCompare(a.week));
}

// User Funnel
function calculateFunnel(allEvents) {
  const funnel = {
    open: new Set(),
    load: new Set(),
    save: new Set(),
    upload: new Set(),
  };
  allEvents.forEach((e) => {
    const id = e.clientID;
    if (e.name === "app::open") funnel.open.add(id);
    if (e.name === "project::load") funnel.load.add(id);
    if (e.name === "project::save") funnel.save.add(id);
    if (e.name === "project::upload") funnel.upload.add(id);
  });
  return {
    open: funnel.open.size,
    load: funnel.load.size,
    save: funnel.save.size,
    upload: funnel.upload.size,
  };
}

// Conversion Rates
function calculateConversion(funnel) {
  return {
    loadRate:
      funnel.open > 0 ? Math.round((funnel.load / funnel.open) * 100) : 0,
    saveRate:
      funnel.load > 0 ? Math.round((funnel.save / funnel.load) * 100) : 0,
    uploadRate:
      funnel.save > 0 ? Math.round((funnel.upload / funnel.save) * 100) : 0,
    overallRate:
      funnel.open > 0 ? Math.round((funnel.upload / funnel.open) * 100) : 0,
  };
}

// TELEMETRY ENDPOINTS
app.get("/", (req, res) => {
  res.status(200).send("Telemetry server is online");
  console.log(`[${new Date().toISOString()}] CONNECTIVITY CHECK (GET /)`);
});

app.post("/", (req, res) => {
  const event = cleanEvent(req.body);
  if (!event) return res.status(400).send("Not a Cublocks telemetry event");

  const shortID = event.clientID
    ? event.clientID.slice(0, 8) + "..."
    : "unknown";
  console.log(
    `[${new Date().toISOString()}] EVENT: ${
      event.name || "unknown"
    } | Client: ${shortID}`
  );

  fs.appendFile(LOG_FILE, JSON.stringify(event) + "\n", (err) => {
    if (err) console.error("Save error:", err);
  });
  res.status(200).send("OK");
});

// CSV EXPORT
app.get("/export-csv", auth, (req, res) => {
  let events = loadEvents();
  events = applyFilters(
    events,
    req.query.from ? new Date(req.query.from) : null,
    req.query.to ? new Date(req.query.to) : null
  );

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
  let events = loadEvents();
  events = applyFilters(
    events,
    req.query.from ? new Date(req.query.from) : null,
    req.query.to ? new Date(req.query.to) : null
  );

  const ranges = [
    { label: "1–25", min: 1, max: 25 },
    { label: "26–100", min: 26, max: 100 },
    { label: "101–500", min: 101, max: 500 },
    { label: "501–1000", min: 501, max: 1000 },
    { label: "1001+", min: 1001, max: Infinity },
  ];

  const selectedRange =
    ranges.find((r) => r.label === req.query.range) || ranges[0];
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

  const allEvents = loadEvents();
  // loadEvents() returns newest first, but sessions and retention must walk
  // events oldest first (otherwise every session and retention rate was 0).
  const chronological = allEvents
    .slice()
    .sort((a, b) => a.timestamp - b.timestamp);

  const basicStats = calculateBasicStats(allEvents);
  const currentlyOnline = calculateOnline(allEvents);
  const dailyActive = calculateDailyActive(allEvents);
  const topEvents = calculateTopEvents(allEvents);
  const analytics = calculateAnalytics(chronological);
  const retention = calculateRetention(chronological);
  const cohortRetention = calculateCohortRetention(chronological);
  const funnel = calculateFunnel(allEvents);
  const conversion = calculateConversion(funnel);

  // Chart data
  const eventTypeData = topEvents.map(([name, count]) => ({
    label: String(name).replace("::", " → "),
    value: count,
  }));
  const platformPie = analytics.topPlatforms.map((p) => ({
    label: p.platform,
    value: p.users,
  }));
  const versionBar = analytics.topVersions.map((v) => ({
    label: v.version,
    value: v.users,
  }));
  const retentionChart = [
    { day: "Day 1", retention: retention.day1 },
    { day: "Day 7", retention: retention.day7 },
    { day: "Day 30", retention: retention.day30 },
  ];
  const funnelChart = [
    { stage: "App Opened", users: funnel.open },
    { stage: "Project Loaded", users: funnel.load },
    { stage: "Project Saved", users: funnel.save },
    { stage: "Project Uploaded", users: funnel.upload },
  ];
  const cohortChartData = cohortRetention.map((c) => ({
    cohort: c.week,
    day1: c.day1,
    day7: c.day7,
    day30: c.day30,
  }));

  // Export URL
  const queryString = new URLSearchParams(req.query).toString();
  const exportUrl = `/export-csv${queryString ? "?" + queryString : ""}`;

  res.render("dashboard", {
    stats: {
      totalEvents: allEvents.length,
      ...basicStats,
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
    chartData: safeJson(dailyActive),
    topEvents,
    exportUrl,
    analytics,
    retention,
    cohortRetention,
    funnel,
    conversion,
    chartExtras: {
      eventTypeData: safeJson(eventTypeData),
      platformPie: safeJson(platformPie),
      versionBar: safeJson(versionBar),
      retentionChart: safeJson(retentionChart),
      funnelChart: safeJson(funnelChart),
      cohortChartData: safeJson(cohortChartData),
    },
    filters: {
      ranges,
      selectedRange: selectedRange.label,
      fromDate: req.query.from || "",
      toDate: req.query.to || "",
    },
  });
});

app.listen(PORT, HOST, () => {
  console.log("\n🚀 Cublocks Telemetry Dashboard is LIVE!");
  console.log(
    `   • Root: http://${HOST}:${PORT}/ → Telemetry server is online`
  );
  console.log(`   • Dashboard: http://localhost:${PORT}/dashboard`);
  console.log(`   • Export CSV: Available on dashboard`);
  console.log(`   • Set DASHBOARD_USER / DASHBOARD_PASS to log in\n`);
});

// server.js
const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const basicAuth = require("basic-auth");

const app = express();
const PORT = process.env.PORT || 3000;
// On a VPS behind nginx use HOST=127.0.0.1, so port 3000 is not open to the internet
const HOST = process.env.HOST || "0.0.0.0";
const LOG_FILE = process.env.DATA_FILE || path.join(__dirname, "telemetry-events.jsonl");

// Telemetry events are small; a low limit stops anyone filling the disk
app.use(express.json({ limit: "100kb" }));
// The website sends events as text/plain (navigator.sendBeacon and no-cors
// fetch), which browsers allow cross-site without a CORS preflight.
app.use(express.text({ type: "text/plain", limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use("/public", express.static(path.join(__dirname, "public")));
// Behind nginx on the same machine: trust its X-Forwarded-* headers (HTTPS, client IP)
app.set("trust proxy", "loopback");

// "Today" on the dashboard is counted in this time zone
const DASHBOARD_TZ = process.env.DASHBOARD_TZ || "Africa/Dar_es_Salaam";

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

// --- Sign-in ----------------------------------------------------------------
// The dashboard uses a sign-in page and a signed cookie (no extra packages).
// The cookie is signed with a key made from DASHBOARD_PASS, so changing the
// password signs everybody out.
const SESSION_COOKIE = "cbt_session";
const SESSION_HOURS = 12; // without "Remember me"
const REMEMBER_DAYS = 30; // with "Remember me"

const sessionKey = () =>
  crypto.createHmac("sha256", "cublocks-telemetry-session").update(String(DASHBOARD_PASS)).digest();

const sameText = (a, b) => {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
};

const checkLogin = (name, pass) =>
  Boolean(DASHBOARD_PASS) && sameText(name, DASHBOARD_USER) && sameText(pass, DASHBOARD_PASS);

function makeSessionToken(user, maxAgeMs) {
  const payload = Buffer.from(JSON.stringify({ u: user, exp: Date.now() + maxAgeMs })).toString("base64url");
  const sig = crypto.createHmac("sha256", sessionKey()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function readSession(req) {
  if (!DASHBOARD_PASS) return null;
  const cookies = Object.fromEntries(
    String(req.headers.cookie || "")
      .split(";")
      .map((c) => c.trim().split("="))
      .filter((p) => p.length >= 2)
      .map(([k, ...v]) => [k, v.join("=")])
  );
  const token = cookies[SESSION_COOKIE];
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", sessionKey()).update(payload).digest("base64url");
  if (!sameText(sig, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (!data.exp || data.exp < Date.now() || data.u !== DASHBOARD_USER) return null;
    return data;
  } catch {
    return null;
  }
}

function setSessionCookie(req, res, remember) {
  const maxAge = remember ? REMEMBER_DAYS * 24 * 3600 * 1000 : SESSION_HOURS * 3600 * 1000;
  const parts = [
    `${SESSION_COOKIE}=${makeSessionToken(DASHBOARD_USER, maxAge)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (remember) parts.push(`Max-Age=${Math.floor(maxAge / 1000)}`);
  if (req.secure) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

const clearSessionCookie = (res) =>
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);

// Stop password guessing: at most 10 wrong tries per address every 15 minutes
const failedLogins = new Map();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILS = 10;
function tooManyFails(ip) {
  const now = Date.now();
  const list = (failedLogins.get(ip) || []).filter((t) => now - t < LOGIN_WINDOW_MS);
  failedLogins.set(ip, list);
  return list.length >= LOGIN_MAX_FAILS;
}
const noteFail = (ip) => failedLogins.set(ip, [...(failedLogins.get(ip) || []), Date.now()]);

// Only allow going back to pages of this site after signing in
const safeNext = (v) => (typeof v === "string" && /^\/(dashboard|export-csv)([/?#]|$)/.test(v) ? v : "/dashboard");

const auth = (req, res, next) => {
  if (!DASHBOARD_PASS) {
    return res.status(503).send("Dashboard disabled: DASHBOARD_PASS not set");
  }
  if (readSession(req)) return next();
  // Scripts (curl) can still send the username and password directly
  const basic = basicAuth(req);
  if (basic && checkLogin(basic.name, basic.pass)) return next();
  return res.redirect(`/login?next=${encodeURIComponent(req.originalUrl)}`);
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
// APPROXIMATE LOCATION
// Each event gets the country, region and city of the internet address it
// came from, looked up offline with geoip-lite (nothing is sent to other
// websites). The internet address itself is never saved. Set LOCATIONS=off
// in .env to switch this off.
let geoip = null;
if (process.env.LOCATIONS !== "off") {
  try {
    geoip = require("geoip-lite");
  } catch {
    console.warn("geoip-lite is not installed: locations are switched off (run npm ci)");
  }
}
const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
// geoip-lite gives region codes; these are Tanzania's (ISO 3166-2:TZ)
const TZ_REGIONS = {
  "01": "Arusha", "02": "Dar es Salaam", "03": "Dodoma", "04": "Iringa", "05": "Kagera",
  "06": "Pemba North", "07": "Unguja North", "08": "Kigoma", "09": "Kilimanjaro",
  "10": "Pemba South", "11": "Unguja South", "12": "Lindi", "13": "Mara", "14": "Mbeya",
  "15": "Mjini Magharibi", "16": "Morogoro", "17": "Mtwara", "18": "Mwanza", "19": "Pwani",
  "20": "Rukwa", "21": "Ruvuma", "22": "Shinyanga", "23": "Singida", "24": "Tabora",
  "25": "Tanga", "26": "Manyara", "27": "Geita", "28": "Katavi", "29": "Njombe",
  "30": "Simiyu", "31": "Songwe",
};
function locate(ip) {
  if (!geoip || !ip) return null;
  const found = geoip.lookup(String(ip).replace(/^::ffff:/, ""));
  if (!found || !found.country) return null;
  let country = found.country;
  try { country = countryNames.of(found.country) || found.country; } catch {}
  const region = found.region
    ? (found.country === "TZ" && TZ_REGIONS[found.region]) || found.region
    : "";
  return { country, region, city: found.city || "" };
}
// "Geita, Tanzania" / "Dar es Salaam, Tanzania" / "Kenya"
const placeName = (e) =>
  e && e.country
    ? [...new Set([e.city, e.region, e.country].filter(Boolean))].join(", ")
    : "";

const KNOWN_EVENTS = new Set([
  "app::open",
  "app::close",
  "project::load",
  "project::save",
  "project::create",
  "project::upload",
  "app::heartbeat", // "still here" every 2 minutes; not stored
]);

// ONLINE NOW
// A computer counts as online when its last open/close was "app opened" AND
// it was heard from (any event or the "still here" signal) in the last
// ONLINE_MINUTES. So a computer that was switched off, crashed or lost its
// internet drops off by itself, even without an "app closed" event.
const ONLINE_MINUTES = Number(process.env.ONLINE_MINUTES) || 5;
const ONLINE_WINDOW = ONLINE_MINUTES * 60 * 1000;
const lastSeen = new Map(); // clientID -> time last heard from (memory only)
function markSeen(clientID, eventTime) {
  // Events sent late (queued while offline) don't mean the computer is on now
  if (Date.now() - eventTime > ONLINE_WINDOW) return;
  lastSeen.set(clientID, Date.now());
}
setInterval(() => {
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  for (const [id, t] of lastSeen) if (t < cutoff) lastSeen.delete(id);
}, 60 * 60 * 1000).unref();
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
    // "web" for the website (cublocks.thecubeafrica.com), else the desktop app
    source: e.source === "web" ? "web" : "desktop",
    // Website only: which editor (games / robotics)
    app: ["games", "robotics"].includes(e.app) ? e.app : "",
    metadata,
    receivedAt: Date.now(),
  };
}

// "Windows" for the desktop app, "Website · Windows" for the website
const platformLabel = (e) =>
  (e.source === "web" ? "Website · " : "") + (String(e.platform || "unknown").split(",")[0] || "unknown");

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
// Locations (allEvents is newest first)
function calculateLocations(allEvents) {
  const userPlace = new Map(); // user -> newest event with a location
  const places = new Map();
  const allUsers = new Set();
  for (const e of allEvents) {
    allUsers.add(e.clientID);
    if (!e.country) continue;
    if (!userPlace.has(e.clientID)) userPlace.set(e.clientID, e);
    const key = [e.country, e.region, e.city].join("|");
    let p = places.get(key);
    if (!p) {
      p = { country: e.country, region: e.region || "", city: e.city || "", users: new Set(), events: 0, last: 0 };
      places.set(key, p);
    }
    p.users.add(e.clientID);
    p.events++;
    p.last = Math.max(p.last, e.timestamp);
  }
  const byCountry = {};
  for (const e of userPlace.values()) byCountry[e.country] = (byCountry[e.country] || 0) + 1;
  return {
    userPlace,
    knownUsers: userPlace.size,
    totalUsers: allUsers.size,
    countries: Object.entries(byCountry)
      .sort((a, b) => b[1] - a[1])
      .map(([country, users]) => ({ country, users })),
    places: [...places.values()]
      .map((p) => ({
        place: [...new Set([p.city, p.region].filter(Boolean))].join(", ") || "City not known",
        country: p.country,
        users: p.users.size,
        events: p.events,
        last: new Date(p.last).toLocaleString("en-GB", {
          timeZone: DASHBOARD_TZ, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
        }),
      }))
      .sort((a, b) => b.users - a.users || b.events - a.events)
      .slice(0, 50),
  };
}

function calculateOnline(allEvents, userPlace = new Map()) {
  const now = Date.now();
  const latestEventPerUser = new Map();
  allEvents.forEach((e) => {
    if (e.name === "app::open" || e.name === "app::close") {
      const cur = latestEventPerUser.get(e.clientID);
      if (!cur || e.timestamp > cur.timestamp)
        latestEventPerUser.set(e.clientID, e);
    }
  });
  return Array.from(latestEventPerUser.entries())
    .filter(([id, e]) => e.name === "app::open" && now - (lastSeen.get(id) || 0) <= ONLINE_WINDOW)
    .sort((a, b) => b[1].timestamp - a[1].timestamp)
    .map(([id, e]) => ({
      clientID: id.slice(0, 8) + "...",
      fullClientID: id,
      since: new Date(e.timestamp).toLocaleString("en-GB", {
        timeZone: DASHBOARD_TZ, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
      }),
      platform: platformLabel(e),
      source: e.source || "desktop",
      version: e.version || "unknown",
      place: placeName(userPlace.get(id)),
      lastSeen: Math.max(0, Math.round((now - (lastSeen.get(id) || now)) / 60000)),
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
      const plat = platformLabel(e);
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

// SIGN-IN PAGES
const noStore = (res) => res.set("Cache-Control", "no-store");

app.get("/login", (req, res) => {
  noStore(res);
  if (readSession(req)) return res.redirect(safeNext(req.query.next));
  res.render("login", {
    error: req.query.error === "1" ? "Wrong username or password." : "",
    disabled: !DASHBOARD_PASS,
    next: safeNext(req.query.next),
    username: "",
  });
});

app.post("/login", (req, res) => {
  noStore(res);
  const ip = req.ip || "unknown";
  const next = safeNext(req.body.next);
  const username = String(req.body.username || "").slice(0, 100);
  const render = (status, error) =>
    res.status(status).render("login", { error, disabled: !DASHBOARD_PASS, next, username });

  if (!DASHBOARD_PASS) return render(503, "Sign-in is switched off: DASHBOARD_PASS is not set on the server.");
  if (tooManyFails(ip)) return render(429, "Too many wrong tries. Wait 15 minutes and try again.");
  if (!checkLogin(username, String(req.body.password || ""))) {
    noteFail(ip);
    console.log(`[${new Date().toISOString()}] FAILED SIGN-IN from ${ip}`);
    return render(401, "Wrong username or password.");
  }
  failedLogins.delete(ip);
  setSessionCookie(req, res, req.body.remember === "on");
  console.log(`[${new Date().toISOString()}] SIGN-IN ${username} from ${ip}`);
  res.redirect(next);
});

app.post("/logout", (req, res) => {
  clearSessionCookie(res);
  res.redirect("/login");
});

// TELEMETRY ENDPOINTS
app.get("/", (req, res) => {
  res.status(200).send("Telemetry server is online");
  console.log(`[${new Date().toISOString()}] CONNECTIVITY CHECK (GET /)`);
});

app.post("/", (req, res) => {
  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  const event = cleanEvent(body);
  if (!event) return res.status(400).send("Not a Cublocks telemetry event");
  markSeen(event.clientID, event.timestamp);
  if (event.name === "app::close") lastSeen.delete(event.clientID);
  // "Still here": only updates Online now, never saved
  if (event.name === "app::heartbeat") return res.status(200).send("OK");
  const place = locate(req.ip);
  if (place) Object.assign(event, place);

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
    "Country",
    "Region",
    "City",
    "Source",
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
    e.country || "",
    e.region || "",
    e.city || "",
    e.source || "desktop",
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
// APP VERSION: the desktop app checks this to know about updates.
// Edit app-version.json (in git) to release a version or force an update.
const APP_VERSION_FILE = path.join(__dirname, "app-version.json");
app.get("/app/version", (req, res) => {
  fs.readFile(APP_VERSION_FILE, "utf8", (err, text) => {
    if (err) return res.status(404).json({ error: "no version file" });
    try {
      const info = JSON.parse(text);
      res.set("Cache-Control", "no-cache");
      res.json(info);
    } catch {
      console.error("app-version.json is not valid JSON");
      res.status(500).json({ error: "version file is broken" });
    }
  });
});

// Online now, for the dashboard to update itself every 15 seconds
app.get("/dashboard/online", auth, (req, res) => {
  noStore(res);
  const allEvents = loadEvents();
  const locations = calculateLocations(allEvents);
  const users = calculateOnline(allEvents, locations.userPlace);
  res.json({ count: users.length, users });
});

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
    place: placeName(e),
    platform: platformLabel(e),
  }));

  const allEvents = loadEvents();
  // loadEvents() returns newest first, but sessions and retention must walk
  // events oldest first (otherwise every session and retention rate was 0).
  const chronological = allEvents
    .slice()
    .sort((a, b) => a.timestamp - b.timestamp);

  const basicStats = calculateBasicStats(allEvents);
  const locations = calculateLocations(allEvents);
  const currentlyOnline = calculateOnline(allEvents, locations.userPlace);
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

  // Today (in DASHBOARD_TZ)
  const dayKey = (ts) => new Date(ts).toLocaleDateString("en-CA", { timeZone: DASHBOARD_TZ });
  const todayKey = dayKey(Date.now());
  const todays = allEvents.filter((e) => dayKey(e.timestamp) === todayKey);
  const today = {
    events: todays.length,
    activeUsers: new Set(todays.map((e) => e.clientID)).size,
    opens: todays.filter((e) => e.name === "app::open").length,
    webUsers: new Set(todays.filter((e) => e.source === "web").map((e) => e.clientID)).size,
  };
  const webUsersAll = new Set(allEvents.filter((e) => e.source === "web").map((e) => e.clientID)).size;
  const projectSaves = allEvents.filter((e) => e.name === "project::save").length;
  const projectUploads = allEvents.filter((e) => e.name === "project::upload").length;

  // Export URL
  const queryString = new URLSearchParams(req.query).toString();
  const exportUrl = `/export-csv${queryString ? "?" + queryString : ""}`;

  noStore(res);
  res.render("dashboard", {
    user: DASHBOARD_USER,
    today,
    timeZone: DASHBOARD_TZ,
    projectSaves,
    projectUploads,
    stats: {
      totalEvents: allEvents.length,
      ...basicStats,
      firstEvent: allEvents.length
        ? new Date(chronological[0].timestamp).toLocaleDateString("en-GB", { timeZone: DASHBOARD_TZ, dateStyle: "medium" })
        : "-",
      lastEvent: allEvents.length
        ? new Date(chronological[chronological.length - 1].timestamp).toLocaleDateString("en-GB", { timeZone: DASHBOARD_TZ, dateStyle: "medium" })
        : "-",
    },
    recent: recentEvents,
    currentlyOnline,
    locations: { ...locations, userPlace: undefined },
    locationsOn: !!geoip,
    onlineCount: currentlyOnline.length,
    onlineWeb: currentlyOnline.filter((u) => u.source === "web").length,
    webUsersAll,
    onlineMinutes: ONLINE_MINUTES,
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

// After a restart, remember who was heard from in the last few minutes
for (const e of loadEvents()) {
  const t = Number(e.receivedAt) || e.timestamp;
  if (Date.now() - t <= ONLINE_WINDOW && !lastSeen.has(e.clientID)) lastSeen.set(e.clientID, t);
}

app.listen(PORT, HOST, () => {
  console.log("\n🚀 Cublocks Telemetry Dashboard is LIVE!");
  console.log(
    `   • Root: http://${HOST}:${PORT}/ → Telemetry server is online`
  );
  console.log(`   • Dashboard: http://localhost:${PORT}/dashboard`);
  console.log(`   • Export CSV: Available on dashboard`);
  console.log(`   • Set DASHBOARD_USER / DASHBOARD_PASS to log in\n`);
});

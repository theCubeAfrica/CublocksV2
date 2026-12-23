// Cublocks: forced and optional updates.
//
// The app reads a small version file from the Cublocks server:
//   https://cublockstelemetry.thecubeafrica.com/app/version
// (telemetry-server/app-version.json in the repository). It says:
//   latest   - the newest version
//   minimum  - versions older than this can't be used any more
//   downloads - one installer per platform (+ optional sha256)
//
// Older than "minimum": the app is blocked behind an "Update required"
// window. It downloads the update itself, shows progress, and installs it.
// The only other choice is Quit.
// Older than "latest" only: a friendly "Update available" with Later.
// When the server can't be reached (offline schools), the app keeps working.

import { app, BrowserWindow, powerMonitor, shell } from "electron";
import crypto from "crypto";
import fs from "fs";
import https from "https";
import os from "os";
import path from "path";
import { spawn } from "child_process";

import log from "../common/log.js";

const VERSION_URL =
    process.env.CUBLOCKS_VERSION_URL ||
    "https://cublockstelemetry.thecubeafrica.com/app/version";
// Installers are only ever downloaded from these places
const ALLOWED_HOSTS = ["cublocks.thecubeafrica.com", "cublockstelemetry.thecubeafrica.com"];
const CHECK_EVERY_MS = 3 * 60 * 60 * 1000; // every 3 hours
const DEFAULT_PAGE = "https://cublocks.thecubeafrica.com/";

let _getWindows = () => [];
let _updateWindow = null;
let _busy = false;
let _remindedFor = null; // optional update already offered this session

// ---------- helpers ----------

/** -1, 0 or 1. "0.0.10" > "0.0.9"; extra text after "-" is ignored. */
export const compareVersions = (a, b) => {
    const pa = String(a || "0").split("-")[0].split(".").map((n) => parseInt(n, 10) || 0);
    const pb = String(b || "0").split("-")[0].split(".").map((n) => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
        const d = (pa[i] || 0) - (pb[i] || 0);
        if (d) return d > 0 ? 1 : -1;
    }
    return 0;
};

/** Which download this computer needs: win32, darwin, linux-appimage or linux-deb */
const platformKey = () => {
    if (process.platform === "linux") return process.env.APPIMAGE ? "linux-appimage" : "linux-deb";
    return process.platform;
};

const allowedUrl = (u) => {
    try {
        const url = new URL(u);
        // Extra hosts for testing only; ignored in the installed app
        const extra = !app.isPackaged && process.env.CUBLOCKS_UPDATE_TEST_HOST ? [process.env.CUBLOCKS_UPDATE_TEST_HOST] : [];
        return url.protocol === "https:" && [...ALLOWED_HOSTS, ...extra].includes(url.hostname);
    } catch (e) {
        return false;
    }
};

const getJson = (url, timeoutMs = 10000) =>
    new Promise((resolve, reject) => {
        const req = https.get(url, { timeout: timeoutMs, headers: { "Cache-Control": "no-cache" } }, (res) => {
            if (res.statusCode !== 200) {
                res.resume();
                reject(new Error(`server answered ${res.statusCode}`));
                return;
            }
            let body = "";
            res.setEncoding("utf8");
            res.on("data", (c) => {
                body += c;
                if (body.length > 100000) req.destroy(new Error("version file too big"));
            });
            res.on("end", () => {
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    reject(new Error("version file is not valid JSON"));
                }
            });
        });
        req.on("timeout", () => req.destroy(new Error("no answer in time")));
        req.on("error", reject);
    });

/** Download to a file, following redirects on allowed hosts. onProgress(0..100 or -1) */
const download = (url, dest, onProgress, redirects = 0) =>
    new Promise((resolve, reject) => {
        if (!allowedUrl(url)) {
            reject(new Error(`download address not allowed: ${url}`));
            return;
        }
        const req = https.get(url, { timeout: 30000 }, (res) => {
            if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirects < 5) {
                res.resume();
                download(new URL(res.headers.location, url).toString(), dest, onProgress, redirects + 1).then(resolve, reject);
                return;
            }
            if (res.statusCode !== 200) {
                res.resume();
                reject(new Error(`download failed: server answered ${res.statusCode}`));
                return;
            }
            const total = parseInt(res.headers["content-length"], 10) || 0;
            let got = 0;
            const hash = crypto.createHash("sha256");
            const out = fs.createWriteStream(dest);
            res.on("data", (chunk) => {
                got += chunk.length;
                hash.update(chunk);
                onProgress(total ? Math.floor((got / total) * 100) : -1, got);
            });
            res.pipe(out);
            out.on("finish", () => out.close(() => resolve(hash.digest("hex"))));
            out.on("error", reject);
            res.on("error", reject);
        });
        req.on("timeout", () => req.destroy(new Error("the download stopped (no data for 30 seconds)")));
        req.on("error", reject);
    });

// ---------- the update window ----------

const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const pageHtml = ({ forced, required, current, latest, message }) => `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>${forced ? "Update required" : "Update available"}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Segoe UI", Ubuntu, Roboto, Helvetica, Arial, sans-serif; color: #2d2340;
         background: #fff; height: 100vh; display: flex; align-items: center; justify-content: center; user-select: none; }
  .card { width: 100%; max-width: 460px; margin: 20px; padding: 0 12px; text-align: center; }
  .logo { font-size: 34px; font-weight: 900; letter-spacing: 1px; margin-bottom: 6px; }
  .logo span:nth-child(1){color:#3d4bf2}.logo span:nth-child(2){color:#2ecc71}.logo span:nth-child(3){color:#ff3b1f}
  .logo span:nth-child(4){color:#2ecc71}.logo span:nth-child(5){color:#a300ff}.logo span:nth-child(6){color:#2ecc71}
  .logo span:nth-child(7){color:#3d4bf2}.logo span:nth-child(8){color:#2ecc71}
  h1 { font-size: 22px; margin: 8px 0 6px; }
  p { margin: 6px 0; line-height: 1.45; color: #5b5470; font-size: 14px; }
  .versions { font-size: 13px; color: #8a8199; margin-top: 4px; }
  .bar { height: 10px; background: #eee9f3; border-radius: 6px; overflow: hidden; margin: 18px 0 6px; display: none; }
  .bar div { height: 100%; width: 0; background: linear-gradient(90deg, #e53a4c, #ff7a59); transition: width .2s; }
  .status { font-size: 13px; min-height: 18px; color: #5b5470; }
  .status.err { color: #c62839; }
  .buttons { display: flex; gap: 10px; justify-content: center; margin-top: 18px; flex-wrap: wrap; }
  a.btn { display: inline-block; text-decoration: none; padding: 10px 22px; border-radius: 999px; font-weight: 700; font-size: 14px; }
  a.primary { background: #e53a4c; color: #fff; }
  a.primary:hover { background: #cc2f40; }
  a.ghost { color: #5b5470; border: 1.5px solid #d9d2e3; }
  a.ghost:hover { background: #f4f0f8; }
  .hidden { display: none !important; }
</style></head>
<body><div class="card">
  <div class="logo"><span>C</span><span>u</span><span>b</span><span>l</span><span>o</span><span>c</span><span>k</span><span>s</span></div>
  <h1>${forced ? "Update required" : required ? "Please update Cublocks" : "A new version is ready"}</h1>
  <p>${esc(message) || (forced
        ? "This version of Cublocks is too old to use. Please update to keep making projects."
        : "A newer Cublocks is available, with fixes and improvements.")}</p>
  ${forced ? "" : `<p><strong>Save your work first:</strong> Cublocks closes to install the update.${required
        ? " Next time you open Cublocks, it will have to be updated." : ""}</p>`}
  <p class="versions">You have ${esc(current)} · New version ${esc(latest)}</p>
  <div class="bar" id="bar"><div id="fill"></div></div>
  <div class="status" id="status"></div>
  <div class="buttons" id="buttons">
    <a class="btn primary" id="go" href="cublocks-update://install">Update now</a>
    <a class="btn ghost" href="cublocks-update://${forced ? "quit" : "later"}">${forced ? "Quit" : "Later"}</a>
  </div>
  <div class="buttons hidden" id="fallback">
    <a class="btn primary" href="cublocks-update://page">Open download page</a>
    <a class="btn ghost" href="cublocks-update://${forced ? "quit" : "later"}">${forced ? "Quit" : "Later"}</a>
  </div>
</div>
<script>
  function setProgress(pct, text) {
    document.getElementById('buttons').classList.add('hidden');
    var bar = document.getElementById('bar'); bar.style.display = 'block';
    document.getElementById('fill').style.width = (pct < 0 ? 100 : pct) + '%';
    var s = document.getElementById('status'); s.className = 'status'; s.textContent = text;
  }
  function setError(text) {
    document.getElementById('bar').style.display = 'none';
    document.getElementById('buttons').classList.add('hidden');
    document.getElementById('fallback').classList.remove('hidden');
    var s = document.getElementById('status'); s.className = 'status err'; s.textContent = text;
  }
</script>
</body></html>`;

const run = (js) => {
    if (_updateWindow && !_updateWindow.isDestroyed()) {
        _updateWindow.webContents.executeJavaScript(js).catch(() => {});
    }
};

const otherWindows = () => _getWindows().filter((w) => w && !w.isDestroyed() && w !== _updateWindow);

const quitApp = (closeOthers) => {
    // At start-up (nothing to save yet) close everything without the
    // "Leave Cublocks?" question; otherwise quit the normal way.
    if (closeOthers) otherWindows().forEach((w) => w.destroy());
    _updateWindow = null;
    app.quit();
};

/** Download and start the installer for this computer */
const installUpdate = async (info, forced) => {
    const key = platformKey();
    const entry = (info.downloads || {})[key];
    const url = entry && (typeof entry === "string" ? entry : entry.url);
    const sha256 = entry && typeof entry === "object" ? String(entry.sha256 || "").toLowerCase() : "";
    if (!url || !allowedUrl(url)) {
        run(`setError(${JSON.stringify("There is no automatic update for this computer. Download it from the website.")})`);
        return;
    }
    const name = decodeURIComponent(new URL(url).pathname.split("/").pop() || "Cublocks-update");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cublocks-update-"));
    const file = path.join(dir, name);
    try {
        log.info(`Update: downloading ${url}`);
        const hash = await download(url, file, (pct, got) => {
            const mb = (got / 1024 / 1024).toFixed(1);
            run(`setProgress(${pct}, ${JSON.stringify(pct < 0 ? `Downloading… ${mb} MB` : `Downloading… ${pct}%`)})`);
        });
        if (sha256 && hash !== sha256) throw new Error("the download is damaged (checksum does not match)");
        run(`setProgress(100, ${JSON.stringify("Installing…")})`);
        log.info(`Update: downloaded ${file}`);

        if (key === "linux-appimage") {
            // Replace the AppImage in place and start the new one
            const current = process.env.APPIMAGE;
            fs.chmodSync(file, 0o755);
            const next = `${current}.new`;
            fs.copyFileSync(file, next);
            fs.chmodSync(next, 0o755);
            fs.renameSync(next, current);
            app.relaunch({ execPath: current });
            quitApp(forced);
        } else if (key === "win32") {
            // One-click installer: closes Cublocks, installs, starts the new one
            spawn(file, [], { detached: true, stdio: "ignore" }).unref();
            setTimeout(() => quitApp(forced), 1500);
        } else {
            // .deb (Ubuntu Software opens it) and .dmg (Mac): the system takes over
            const err = await shell.openPath(file);
            if (err) throw new Error(err);
            run(`setProgress(100, ${JSON.stringify("Follow the installer window. Cublocks will now close.")})`);
            setTimeout(() => quitApp(forced), 5000);
        }
    } catch (e) {
        log.error("Update failed:", e);
        run(`setError(${JSON.stringify(`The update could not be installed: ${e.message}. Download it from the website instead.`)})`);
    }
};

const showUpdateWindow = (info, forced, required = forced) => {
    if (_updateWindow && !_updateWindow.isDestroyed()) {
        _updateWindow.focus();
        return;
    }
    const parent = otherWindows()[0];
    _updateWindow = new BrowserWindow({
        width: 540,
        height: forced ? 430 : 470,
        resizable: false,
        minimizable: !forced,
        maximizable: false,
        fullscreenable: false,
        modal: !!parent && !forced,
        parent: forced ? undefined : parent,
        alwaysOnTop: forced,
        autoHideMenuBar: true,
        title: forced ? "Cublocks: update required" : "Cublocks: update available",
        show: false,
        webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true },
    });
    _updateWindow.setMenu(null);
    if (forced) otherWindows().forEach((w) => w.hide()); // nothing else can be used
    _updateWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(pageHtml({
        forced,
        required,
        current: app.getVersion(),
        latest: info.latest,
        message: info.message,
    }))}`);
    _updateWindow.once("ready-to-show", () => _updateWindow && _updateWindow.show());

    // Buttons are links: cublocks-update://install | later | quit | page
    const onLink = (e, url) => {
        e.preventDefault();
        const action = String(url).replace(/^cublocks-update:\/\//, "").replace(/\/$/, "");
        if (action === "install" && !_busy) {
            _busy = true;
            installUpdate(info, forced).finally(() => {
                _busy = false;
            });
        } else if (action === "page") {
            shell.openExternal(allowedUrl(info.page) ? info.page : DEFAULT_PAGE);
        } else if (action === "later" && !forced) {
            _updateWindow.close();
        } else if (action === "quit") {
            quitApp(true);
        }
    };
    _updateWindow.webContents.on("will-navigate", onLink);
    _updateWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    _updateWindow.on("closed", () => {
        const wasForced = forced && _updateWindow;
        _updateWindow = null;
        if (wasForced) quitApp(true); // closing "Update required" closes Cublocks
    });
};

// ---------- checking ----------

export const checkForUpdates = async (atStartup = false) => {
    if (_busy || (_updateWindow && !_updateWindow.isDestroyed())) return;
    let info;
    try {
        info = await getJson(VERSION_URL);
    } catch (e) {
        log.info(`Update check: could not reach the server (${e.message}); carrying on`);
        return;
    }
    const current = app.getVersion();
    if (!info || !info.latest) return;
    if (info.minimum && compareVersions(current, info.minimum) < 0) {
        log.warn(`Update check: ${current} is older than the minimum ${info.minimum}: update required`);
        if (atStartup) {
            showUpdateWindow(info, true); // blocked: update or quit
        } else if (_remindedFor !== `min:${info.latest}`) {
            // Mid-session: don't take away unsaved work; blocked next start
            _remindedFor = `min:${info.latest}`;
            showUpdateWindow(info, false, true);
        }
    } else if (compareVersions(current, info.latest) < 0) {
        log.info(`Update check: ${info.latest} is available (have ${current})`);
        if (_remindedFor !== info.latest) {
            _remindedFor = info.latest;
            showUpdateWindow(info, false);
        }
    } else {
        log.info(`Update check: ${current} is up to date`);
    }
};

/**
 * Start checking: now, every 3 hours and when the computer wakes up.
 * getWindows() returns the app's windows (hidden while an update is required).
 */
export const initUpdates = (getWindows) => {
    _getWindows = getWindows;
    if (!app.isPackaged && !process.env.CUBLOCKS_VERSION_URL) {
        log.info("Update check: skipped in development (set CUBLOCKS_VERSION_URL to test)");
        return;
    }
    setTimeout(() => checkForUpdates(true), 1500);
    setInterval(() => checkForUpdates(false), CHECK_EVERY_MS).unref();
    try {
        powerMonitor.on("resume", () => setTimeout(() => checkForUpdates(false), 15000));
    } catch (e) {
        // powerMonitor not available
    }
};

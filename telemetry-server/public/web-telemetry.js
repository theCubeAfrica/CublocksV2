/*
 * Cublocks website usage statistics.
 *
 * Included on the website's pages (splash page, /GamesAnimations/, /Robotics/):
 *   <script defer src="https://cublockstelemetry.thecubeafrica.com/public/web-telemetry.js"></script>
 * Optional on an editor page: data-app="games" or data-app="robotics"
 * (otherwise it is worked out from the address).
 *
 * Same rules as the desktop app:
 *  - Nothing is sent until the user says yes (asked once, remembered).
 *  - A random ID per browser, no names or personal information.
 *  - Events: app::open, app::close, app::heartbeat (every 2 minutes, for
 *    "Online now"), and project::create/load/save/upload from the editor.
 *  - Marked source "web" so the dashboard shows website users separately.
 * The splash page only asks the question; the editors send the events.
 */
(function () {
    'use strict';
    if (window.CublocksTelemetry) return;

    var script = document.currentScript;
    var SERVER = (script && script.getAttribute('data-server')) || 'https://cublockstelemetry.thecubeafrica.com/';
    var CONSENT_KEY = 'cublocks-usage-consent'; // "yes" | "no"
    var ID_KEY = 'cublocks-usage-id';
    var HEARTBEAT_MS = 2 * 60 * 1000;

    var app = (script && script.getAttribute('data-app')) || '';
    if (!app) {
        var path = location.pathname.toLowerCase();
        if (path.indexOf('/gamesanimations') === 0) app = 'games';
        else if (path.indexOf('/robotics') === 0) app = 'robotics';
    }

    var store = {
        get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
    };

    var newId = function () {
        if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
        var s = '';
        for (var i = 0; i < 32; i++) s += Math.floor(Math.random() * 16).toString(16);
        return s.slice(0, 8) + '-' + s.slice(8, 12) + '-' + s.slice(12, 16) + '-' + s.slice(16, 20) + '-' + s.slice(20);
    };

    var clientID = function () {
        var id = store.get(ID_KEY);
        if (!id || !/^[A-Za-z0-9-]{8,64}$/.test(id)) {
            id = newId();
            store.set(ID_KEY, id);
        }
        return id;
    };

    var platform = function () {
        var ua = navigator.userAgent || '';
        if (/Android/i.test(ua)) return 'Android';
        if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
        if (/CrOS/i.test(ua)) return 'ChromeOS';
        if (/Windows/i.test(ua)) return 'Windows';
        if (/Mac OS X|Macintosh/i.test(ua)) return 'macOS';
        if (/Linux/i.test(ua)) return 'Linux';
        return 'Other';
    };

    var consented = function () { return store.get(CONSENT_KEY) === 'yes'; };

    var send = function (name, extra) {
        if (!consented() || !app) return;
        var body = {
            clientID: clientID(),
            id: newId(),
            name: name,
            platform: platform(),
            timestamp: Date.now(),
            userTimezone: new Date().getTimezoneOffset(),
            version: 'web',
            source: 'web',
            app: app
        };
        if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) body[k] = extra[k];
        var text = JSON.stringify(body);
        try {
            // text/plain needs no CORS preflight; sendBeacon also works while the page closes
            if (navigator.sendBeacon && navigator.sendBeacon(SERVER, new Blob([text], {type: 'text/plain'}))) return;
        } catch (e) { /* fall back to fetch */ }
        try {
            fetch(SERVER, {method: 'POST', mode: 'no-cors', keepalive: true,
                headers: {'Content-Type': 'text/plain'}, body: text}).catch(function () {});
        } catch (e) { /* ignore: statistics must never break the editor */ }
    };

    // ---------- session: open, still here, close ----------
    var started = false;
    var closed = false;
    var start = function () {
        if (started || !app || !consented()) return;
        started = true;
        send('app::open');
        setInterval(function () {
            if (!closed) send('app::heartbeat');
        }, HEARTBEAT_MS);
        var close = function () {
            if (closed) return;
            closed = true;
            send('app::close');
        };
        window.addEventListener('pagehide', close);
        // Coming back from the browser's back/forward cache: a new session
        window.addEventListener('pageshow', function (e) {
            if (e.persisted && closed) {
                closed = false;
                send('app::open');
            }
        });
    };

    // ---------- project events from the editor (render-gui.jsx) ----------
    var NAMES = {
        projectWasCreated: 'project::create',
        projectDidLoad: 'project::load',
        projectDidSave: 'project::save',
        projectWasUploaded: 'project::upload'
    };
    var project = function (event, meta) {
        var name = NAMES[event];
        if (!name) return;
        meta = meta || {};
        var numbers = {};
        for (var k in meta) {
            if (Object.prototype.hasOwnProperty.call(meta, k) && typeof meta[k] === 'number' && isFinite(meta[k])) {
                numbers[k] = meta[k];
            }
        }
        send(name, {
            projectName: typeof meta.projectName === 'string' ? meta.projectName.slice(0, 100) : '',
            language: typeof meta.language === 'string' ? meta.language : '',
            metadata: numbers
        });
    };

    // ---------- the question (once per browser) ----------
    var lang = function () {
        // cublocks-locale: splash page and editors; language: home page
        var l = store.get('cublocks-locale') || store.get('language') || document.documentElement.lang || navigator.language || 'en';
        return String(l).toLowerCase().indexOf('sw') === 0 ? 'sw' : 'en';
    };
    var TEXT = {
        en: {
            title: 'Help us improve Cublocks',
            body: 'Can Cublocks count how it is used? This means which editor is opened, ' +
                'saving, loading and uploading projects, and the approximate location ' +
                '(country, region and city, from the internet address, which is not kept). ' +
                'We do NOT collect names or any other personal information.',
            yes: 'Yes, share',
            no: 'No, thanks'
        },
        sw: {
            title: 'Tusaidie kuboresha Cublocks',
            body: 'Je, Cublocks inaweza kuhesabu jinsi inavyotumika? Yaani kihariri kipi ' +
                'kinafunguliwa, kuhifadhi, kufungua na kupakia miradi, na mahali takriban ' +
                '(nchi, mkoa na mji, kutoka anwani ya mtandao, ambayo haihifadhiwi). ' +
                'HATUKUSANYI majina wala taarifa nyingine binafsi.',
            yes: 'Ndiyo, shiriki',
            no: 'Hapana, asante'
        }
    };
    var ask = function () {
        if (store.get(CONSENT_KEY)) return;
        var t = TEXT[lang()];
        var bar = document.createElement('div');
        bar.setAttribute('role', 'dialog');
        bar.setAttribute('aria-label', t.title);
        bar.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483000;' +
            'width:min(640px,calc(100% - 24px));box-sizing:border-box;background:#fff;color:#2d2340;' +
            'border-radius:14px;box-shadow:0 10px 34px rgba(45,35,64,.22);padding:16px 18px;' +
            'font:14px/1.45 "Segoe UI",Ubuntu,Roboto,Helvetica,Arial,sans-serif;';
        var h = document.createElement('div');
        h.textContent = t.title;
        h.style.cssText = 'font-weight:700;font-size:15px;margin-bottom:4px;';
        var p = document.createElement('div');
        p.textContent = t.body;
        p.style.cssText = 'color:#5b5470;';
        var row = document.createElement('div');
        row.style.cssText = 'display:flex;gap:10px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap;';
        var button = function (label, primary, value) {
            var b = document.createElement('button');
            b.type = 'button';
            b.textContent = label;
            b.style.cssText = 'cursor:pointer;border-radius:999px;padding:8px 18px;font-weight:700;font-size:14px;font-family:inherit;' +
                (primary ? 'background:#e53a4c;color:#fff;border:0;' : 'background:#fff;color:#5b5470;border:1.5px solid #d9d2e3;');
            b.addEventListener('click', function () {
                store.set(CONSENT_KEY, value);
                bar.remove();
                if (value === 'yes') start();
            });
            return b;
        };
        row.appendChild(button(t.no, false, 'no'));
        row.appendChild(button(t.yes, true, 'yes'));
        bar.appendChild(h);
        bar.appendChild(p);
        bar.appendChild(row);
        document.body.appendChild(bar);
    };

    window.CublocksTelemetry = {
        project: function (event, meta) {
            try { project(event, meta); } catch (e) { /* never break the editor */ }
        },
        // To ask again, e.g. from a settings link: CublocksTelemetry.reset()
        reset: function () { store.set(CONSENT_KEY, ''); ask(); }
    };

    var init = function () {
        ask();
        start();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();

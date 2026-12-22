import {
    BrowserWindow,
    Menu,
    app,
    dialog,
    ipcMain,
    shell,
    systemPreferences,
} from "electron";
import fs from "fs-extra";
import path from "path";
import { URL } from "url";
import { promisify } from "util";

import argv from "./argv";
import { getFilterForExtension } from "./FileFilters";
import telemetry from "./ScratchDesktopTelemetry";
import "./LocaleService";

import MacOSMenu from "./MacOSMenu";
import log from "../common/log.js";
import packageJson from "../../package.json";

//auto updater
import { autoUpdater } from "electron-updater";

//....................................................................................

// =====================================================
// File launch context (.sb3 → app, .cube → robotics)
// =====================================================

let pendingLaunchContext = null;

const loadProjectFromPath = (filePath) => {
    if (!filePath) return;

    const ext = path.extname(filePath).toLowerCase();

    let route = null;
    if (ext === ".sb3") route = "app";
    if (ext === ".cube") route = "robotics";
    if (!route) return;

    log.info(`File open detected: ${filePath} → ${route}`);

    pendingLaunchContext = {
        filePath,
        fileType: ext.slice(1),
        route,
        data: promisify(fs.readFile)(filePath),
    };
};

//...........................................................................

if (argv._?.length) {
    const file = argv._.find((a) => a.endsWith(".sb3") || a.endsWith(".cube"));
    if (file) loadProjectFromPath(file);
}

//............................................................................

//.....................................................................................
// Suppress deprecation warning
app.allowRendererProcessReuse = true;

telemetry.appWasOpened();

// Global window references
const _windows = {};
const PORT = process.env.PORT || 8601;

// Bluetooth globals
let bluetoothPinCallback;
let selectBluetoothCallback;
let deviceWindow;
let isDeviceSelected = false;

// USB globals
let usbWindow = null;
let deviceList = [];
let selectedDeviceCallback;

// Enable local Scratch Link
app.commandLine.appendSwitch(
    "host-resolver-rules",
    "MAP device-manager.scratch.mit.edu 127.0.0.1"
);

const defaultSize = { width: 1280, height: 800 };
const isDevelopment = process.env.NODE_ENV !== "production";
const devToolKey =
    process.platform === "darwin"
        ? { alt: true, control: false, meta: true, shift: false, code: "KeyI" }
        : { alt: false, control: true, meta: false, shift: true, code: "KeyI" };

const getMainWindowSize = () => {
    if (_windows.main && !_windows.main.isDestroyed()) {
        const [width, height] = _windows.main.getSize();
        return { width, height };
    }
    return defaultSize;
};

let splashfullUrl;
let roboticsfullUrl;

// 🔹 FUNCTION for updating the cublocks app:
const initAutoUpdater = () => {
    if (isDevelopment) {
        log.info("Auto-updater: skipped in development mode");
        return;
    }

    if (process.platform !== "win32" && process.platform !== "darwin") {
        log.info("Auto-updater: unsupported platform, skipping");
        return;
    }

    try {
        autoUpdater.logger = log;
    } catch (e) {
        log.warn("Failed to attach autoUpdater logger", e);
    }

    log.info("Auto-updater: initializing…");

    autoUpdater.on("checking-for-update", () => {
        log.info("Auto-updater: checking for update…");
    });

    autoUpdater.on("update-available", (info) => {
        log.info(`Auto-updater: update available ${info.version}`);
    });

    autoUpdater.on("update-not-available", (info) => {
        log.info(`Auto-updater: no update available (current ${info.version})`);
    });

    autoUpdater.on("error", (err) => {
        log.error("Auto-updater error:", err);
    });

    autoUpdater.on("download-progress", (progress) => {
        log.info(
            `Auto-updater: download ${Math.round(progress.percent)}% ` +
                `(${Math.round(progress.transferred / 1024 / 1024)}MB / ` +
                `${Math.round(progress.total / 1024 / 1024)}MB)`
        );
    });

    autoUpdater.on("update-downloaded", async (info) => {
        log.info(`Auto-updater: update ${info.version} downloaded`);

        if (_windows.main && !_windows.main.isDestroyed()) {
            const choice = await dialog.showMessageBox(_windows.main, {
                type: "question",
                buttons: ["Restart now", "Later"],
                defaultId: 0,
                cancelId: 1,
                title: "Update ready",
                message: `A new version of ${packageJson.productName} is ready to install.`,
                detail: "Restart now to apply the update, or choose Later and it will install the next time you open the app.",
            });

            if (choice.response === 0) {
                log.info("Auto-updater: quitting and installing update");
                autoUpdater.quitAndInstall();
            } else {
                log.info("Auto-updater: user chose to update later");
            }
        } else {
            autoUpdater.quitAndInstall();
        }
    });

    autoUpdater.checkForUpdatesAndNotify();
};

const displayPermissionDeniedWarning = (browserWindow, permissionType) => {
    if (!browserWindow || browserWindow.isDestroyed()) {
        log.warn("Cannot show permission denied warning: window destroyed");
        return;
    }
    let title, message;
    switch (permissionType) {
        case "camera":
            title = "Camera Permission Denied";
            message =
                "Permission to use the camera has been denied. Cublocks will not be able to take a photo or use video sensing blocks.";
            break;
        case "microphone":
            title = "Microphone Permission Denied";
            message =
                "Permission to use the microphone has been denied. Cublocks will not be able to record sounds or detect loudness.";
            break;
        default:
            title = "Permission Denied";
            message = "A permission has been denied.";
    }
    const instructions =
        process.platform === "darwin"
            ? 'To change Cublocks permissions, please check "Security & Privacy" in System Preferences.'
            : "To change Cublocks permissions, please check your system settings and restart Cublocks.";
    message = `${message}\n\n${instructions}`;

    dialog
        .showMessageBox(browserWindow, { type: "warning", title, message })
        .catch((err) => {
            log.error(`Error showing permission denied dialog: ${err}`);
        });
};

const makeFullUrl = (url, search = null) => {
    const baseUrl = isDevelopment
        ? `http://localhost:${PORT}/`
        : `file://${path.join(__dirname, "../renderer")}/`;
    const fullUrl = new URL(url, baseUrl);
    if (search) fullUrl.search = search;
    const result = fullUrl.toString();
    log.info(`makeFullUrl: ${result}`);
    return result;
};

const macOSMediaPermissionCache = {
    camera: null,
    microphone: null,
};

const ensureMacOSMediaAccess = async (mediaType) => {
    if (process.platform !== "darwin") return true;

    // Already resolved → silent
    if (macOSMediaPermissionCache[mediaType] !== null) {
        return macOSMediaPermissionCache[mediaType];
    }

    // Bring app to foreground (CRITICAL on macOS)
    if (_windows.main && !_windows.main.isDestroyed()) {
        _windows.main.show();
        _windows.main.focus();
        app.focus({ steal: true });
    }

    // Small delay prevents invisible dialogs
    await new Promise((r) => setTimeout(r, 300));

    const granted = await systemPreferences.askForMediaAccess(mediaType);
    macOSMediaPermissionCache[mediaType] = granted;

    log.info(
        `macOS ${mediaType} permission → ${granted ? "granted" : "denied"}`
    );

    return granted;
};

const handlePermissionRequest = async (
    webContents,
    permission,
    callback,
    details
) => {
    if (permission !== "media") {
        return callback(false);
    }

    // ===== WINDOWS / LINUX =====
    if (process.platform !== "darwin") {
        log.info(`Media permission requested (${process.platform}) → granted`);
        return callback(true);
    }

    // ===== macOS =====
    if (process.platform === "darwin") {
        let needCamera = false;
        let needMic = false;

        for (const type of details.mediaTypes || []) {
            if (type === "video") needCamera = true;
            if (type === "audio") needMic = true;
        }

        if (needMic) {
            const ok = await ensureMacOSMediaAccess("microphone");
            if (!ok) {
                displayPermissionDeniedWarning(_windows.main, "microphone");
                return callback(false);
            }
        }

        if (needCamera) {
            const ok = await ensureMacOSMediaAccess("camera");
            if (!ok) {
                displayPermissionDeniedWarning(_windows.main, "camera");
                return callback(false);
            }
        }

        log.info("Media permission granted (macOS)");
        return callback(true);
    }

    callback(false);
};

const createWindow = ({
    search = "route=splash",
    url = "index.html",
    ...options
}) => {
    log.info(`Creating window with URL: ${url}, search: ${search}`);
    const window = new BrowserWindow({
        useContentSize: true,
        show: false,
        webPreferences: {
            contextIsolation: false,
            nodeIntegration: true,
            experimentalFeatures: true,
            devTools: isDevelopment, // 🔴 HARD DISABLE IN PRODUCTION
        },
        ...options,
    });
    const webContents = window.webContents;
    // 🔒 PRODUCTION HARD LOCK — put this HERE

    // === HANDLE mailto: links in all windows (fixes sub-window issue) ===
    webContents.setWindowOpenHandler(({ url }) => {
        if (url.startsWith("mailto:")) {
            shell
                .openExternal(url)
                .catch((err) => log.error("Failed to open mailto:", err));
            return { action: "deny" };
        }
        // Open web links in the system browser. Electron 22+ no longer emits the
        // "new-window" event, so without this they would open inside the app with
        // Node integration enabled.
        if (/^https?:/i.test(url)) {
            shell
                .openExternal(url)
                .catch((err) => log.error(`Error opening external URL: ${err}`));
            return { action: "deny" };
        }
        return { action: "allow" };
    });

    // Fallback: also intercept navigation (covers <a href="mailto:"> clicks)
    webContents.on("will-navigate", (event, navigationUrl) => {
        if (navigationUrl.startsWith("mailto:")) {
            event.preventDefault();
            shell
                .openExternal(navigationUrl)
                .catch((err) => log.error("Failed to open mailto:", err));
        }
    });

    if (!isDevelopment) {
        webContents.on("devtools-opened", () => {
            webContents.closeDevTools();
        });
    }

    webContents.session.setPermissionRequestHandler(
        (webContents, permission, cb, details) => {
            if (permission === "bluetooth") {
                log.info("Granting Bluetooth permission");
                cb(true);
            } else {
                handlePermissionRequest(webContents, permission, cb, details);
            }
        }
    );

    // Automatically grant serial permission for all windows (safe)
    webContents.session.setPermissionCheckHandler(
        (webContents, permission) => permission === "serial"
    );

    // webContents.on("before-input-event", (event, input) => {
    //     if (
    //         input.code === devToolKey.code &&
    //         input.alt === devToolKey.alt &&
    //         input.control === devToolKey.control &&
    //         input.meta === devToolKey.meta &&
    //         input.shift === devToolKey.shift &&
    //         input.type === "keyDown" &&
    //         !input.isAutoRepeat &&
    //         !input.isComposing
    //     ) {
    //         event.preventDefault();
    //         if (!window.isDestroyed()) {
    //             webContents.openDevTools({ mode: "detach", activate: true });
    //         }
    //     }
    // });
    webContents.on("before-input-event", (event, input) => {
        if (!isDevelopment) {
            // BLOCK ALL DEVTOOLS SHORTCUTS IN PRODUCTION
            if (
                input.key === "F12" ||
                (input.control &&
                    input.shift &&
                    input.key?.toLowerCase() === "i") ||
                (input.meta && input.alt && input.key?.toLowerCase() === "i")
            ) {
                event.preventDefault();
            }
            return;
        }

        // DEV MODE ONLY
        if (
            input.code === devToolKey.code &&
            input.alt === devToolKey.alt &&
            input.control === devToolKey.control &&
            input.meta === devToolKey.meta &&
            input.shift === devToolKey.shift &&
            input.type === "keyDown" &&
            !input.isAutoRepeat &&
            !input.isComposing
        ) {
            event.preventDefault();
            if (!window.isDestroyed()) {
                webContents.openDevTools({ mode: "detach", activate: true });
            }
        }
    });

    webContents.on("new-window", (event, url) => {
        log.info(`Opening external URL: ${url}`);
        shell
            .openExternal(url)
            .catch((err) => log.error(`Error opening external URL: ${err}`));
        event.preventDefault();
    });

    const fullUrl = makeFullUrl(url, search);
    log.info(`Loading URL: ${fullUrl}`);
    window
        .loadURL(fullUrl)
        .catch((err) => log.error(`Failed to load URL ${fullUrl}: ${err}`));

    webContents.on("did-finish-load", () => {
        webContents.insertCSS(`
      * {
        -webkit-user-select: none !important;
        user-select: none !important;
        -webkit-user-drag: none !important;
        user-drag: none !important;
      }
      input,
      textarea,
      [contenteditable="true"],
      .ace_editor,
      .ace_editor * {
        -webkit-user-select: text !important;
        user-select: text !important;
        -webkit-user-drag: auto !important;
        user-drag: auto !important;
      }
      button,
      [role="button"],
      .btn {
        cursor: pointer;
      }
    `);
    });

    window.once("ready-to-show", () => {
        log.info("Window ready to show");
        if (!window.isDestroyed()) {
            webContents.send("ready-to-show");
        }
    });

    window.on("closed", () => {
        log.info(`Window closed: ${url}`);
    });

    return window;
};

// === Window Creators ===
const createAboutWindow = () =>
    createWindow({
        width: 400,
        height: 400,
        parent: _windows.main,
        resizable: false,
        minimizable: false,
        maximizable: false,
        frame: true,
        title: `About ${packageJson.productName}`,
        url: "about.html",
        autoHideMenuBar: true,
    });

// === Window Creators ===
const createAiWindow = () =>
    createWindow({
        width: getMainWindowSize().width * 0.95 || defaultSize.width * 0.95,
        height: getMainWindowSize().height * 0.95 || defaultSize.height * 0.95,
        parent: _windows.main,
        resizable: false,
        minimizable: true,
        maximizable: false,
        frame: true,
        title: `AI ${packageJson.productName}`,
        url: "https://teachablemachine.withgoogle.com/train",
        search: "",
        autoHideMenuBar: false,
        // Remote website: never give it Node.js access
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            devTools: isDevelopment,
        },
    });

const createlinkAppWindow = () => {
    log.info("Creating linkApp window");
    const window = createWindow({
        width: getMainWindowSize().width * 0.5 || defaultSize.width * 0.5,
        height: getMainWindowSize().height * 0.5 || defaultSize.height * 0.8,
        parent: _windows.main,
        url: "LinkWebdist/index.html",
        title: `${packageJson.productName} linkApp`,
    });
    const wc = window.webContents;

    wc.on("select-bluetooth-device", (event, deviceList, callback) => {
        event.preventDefault();
        log.info(`select-bluetooth-device: ${deviceList.length} devices`);
        if (isDeviceSelected) return;
        selectBluetoothCallback = callback;

        if (!deviceWindow) deviceWindow = createBluetoothWindow();
        else if (!deviceWindow.isDestroyed()) deviceWindow.show();

        if (deviceWindow && !deviceWindow.isDestroyed()) {
            deviceWindow.webContents.send("bluetooth-device-list", deviceList);
        }
    });

    wc.session.setBluetoothPairingHandler((details, callback) => {
        log.info("Bluetooth pairing request:", details);
        bluetoothPinCallback = callback;
        if (!window.isDestroyed())
            wc.send("bluetooth-pairing-request", details);
    });

    return window;
};

const createBluetoothWindow = () => {
    log.info("Creating Bluetooth window");
    const window = createWindow({
        width: 300,
        height: 400,
        parent: _windows.main,
        url: "LinkWebdist/devices.html",
        modal: false, // ← Change to false (key for click-outside close)
        resizable: false,
        frame: false, // Keep title bar if you want, or false for cleaner look
        transparent: false,
        alwaysOnTop: true, // Keeps it above main window
        skipTaskbar: true, // Optional: doesn't show in taskbar/dock
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        },
    });

    window.on("ready-to-show", () => {
        if (!window.isDestroyed()) window.show();
    });

    // === CLOSE WHEN CLICKING OUTSIDE (blur) ===
    window.on("blur", () => {
        if (window && !window.isDestroyed()) {
            window.close(); // This triggers the 'closed' handler below
        }
    });

    window.on("closed", () => {
        if (!isDeviceSelected && selectBluetoothCallback) {
            selectBluetoothCallback("");
            selectBluetoothCallback = null;
        }
        deviceWindow = null;
        isDeviceSelected = false;
    });

    window.webContents.on("did-fail-load", (e, code, desc) => {
        log.error(`Bluetooth load failed: ${code} - ${desc}`);
        if (_windows.main && !_windows.main.isDestroyed()) {
            dialog.showMessageBox(_windows.main, {
                type: "error",
                title: "Bluetooth Error",
                message: "Failed to load device selector.",
                detail: desc,
            });
        }
    });

    return window;
};

const createUsbWindow = () => {
    log.info("Creating USB window");
    return createWindow({
        width: 400,
        height: 300,
        parent: _windows.main,
        search: "route=usb",
        modal: true,
        frame: false,
    });
};

const PROJECT_MIME_TYPES = [
    "application/x.scratch.sb3",
    "application/x.cublocks.cube",
];
const getIsProjectSave = (item) =>
    PROJECT_MIME_TYPES.includes(item.getMimeType()) ||
    [".sb3", ".cube"].includes(path.extname(item.getFilename()).toLowerCase());
const getIsMicroBit = (d) => d.vendorId === 0x0d28 && d.productId === 0x0204;

// === Main Window ===
const createMainWindow = () => {
    let search = "route=splash";
    if (pendingLaunchContext) {
        search = `route=${pendingLaunchContext.route}`;
    }
    const window = createWindow({
        width: defaultSize.width,
        height: defaultSize.height,
        title: `${packageJson.productName} ${packageJson.version}`,
        search,
    });
    const wc = window.webContents;

    wc.session.on("will-download", (event, item) => {
        const isProject = getIsProjectSave(item);
        const filename = item.getFilename();
        const ext = path.extname(filename);
        const options = { defaultPath: filename };
        if (ext) options.filters = [getFilterForExtension(ext.slice(1))];

        const savePath = dialog.showSaveDialogSync(window, options);
        if (!savePath) {
            item.cancel();
            if (isProject) telemetry.projectSaveCanceled();
            return;
        }

        const tempPath = path.join(
            app.getPath("temp"),
            path.basename(savePath)
        );
        item.setSavePath(tempPath);

        item.on("done", async (e, state) => {
            if (state !== "completed") {
                if (isProject) telemetry.projectSaveCanceled();
                return;
            }
            try {
                await fs.move(tempPath, savePath, { overwrite: true });
                if (isProject && !window.isDestroyed()) {
                    wc.send("setTitleFromSave", {
                        title: path.basename(savePath, ext),
                    });
                    telemetry.projectSaveCompleted(
                        path.basename(savePath, ext)
                    );
                }
            } catch (err) {
                if (isProject) telemetry.projectSaveCanceled();
                dialog.showMessageBox(window, {
                    type: "error",
                    title: "Save Failed",
                    message: err.message,
                });
                fs.unlink(tempPath).catch(() => {});
            }
        });
    });

    let isClosing = false;
    window.on("close", (e) => {
        if (isClosing || window.isDestroyed()) return;
        isClosing = true;
        const choice = dialog.showMessageBoxSync(window, {
            type: "question",
            message: "Leave Cublocks?",
            detail: "Any unsaved changes will be lost.",
            buttons: ["Stay", "Leave"],
            cancelId: 0,
        });
        if (choice === 0) {
            e.preventDefault();
            isClosing = false;
        } else {
            // Hide straight away, then quit once "app closed" has been sent
            // (at most 8 seconds), so the dashboard sees the computer leave.
            e.preventDefault();
            window.hide();
            let quit = () => {
                quit = () => {};
                if (!window.isDestroyed()) window.destroy();
                app.quit();
            };
            Promise.resolve()
                .then(() => telemetry.appWillClose())
                .catch((err) => log.error("appWillClose telemetry failed", err))
                .then(() => quit());
        }
    });

    window.once("ready-to-show", () => {
        if (!window.isDestroyed()) window.show();
    });

    window.on("closed", () => {
        ipcMain.removeAllListeners();
        delete _windows.main;
    });

    return window;
};

// === App Setup ===
if (process.platform === "darwin") {
    Menu.setApplicationMenu(Menu.buildFromTemplate(MacOSMenu(app)));
} else {
    Menu.setApplicationMenu(null);
}

app.on("window-all-closed", () => {
    BrowserWindow.getAllWindows().forEach((w) => w.destroy());
    app.quit();
});

// app.on("will-quit", () => telemetry.appWillClose());
app.on("before-quit", (e) => {
    // Quitting some other way (menu, Cmd+Q, system): send "app closed" first
    if (telemetry.closeRecorded) return;
    e.preventDefault();
    Promise.resolve()
        .then(() => telemetry.appWillClose())
        .catch((err) => log.error("appWillClose telemetry failed", err))
        .then(() => app.quit());
});

if (process.platform === "win32") {
    try {
        fs.unlinkSync(
            path.join(app.getPath("userData"), "DevTools Extensions")
        );
    } catch (_) {}
}

let cublocksWin;

//...........................................................................

const gotLock = app.requestSingleInstanceLock();

if (!gotLock) {
    app.quit();
} else {
    app.on("second-instance", (_event, argv) => {
        const file = argv.find(
            (a) => a.endsWith(".sb3") || a.endsWith(".cube")
        );

        if (file) {
            loadProjectFromPath(file);
            if (
                pendingLaunchContext &&
                _windows.main &&
                !_windows.main.isDestroyed()
            ) {
                _windows.main.focus();
                _windows.main.webContents.send(
                    "navigate-to",
                    pendingLaunchContext.route
                );
            }
        }
    });
}
app.on("open-file", (event, filePath) => {
    event.preventDefault();
    loadProjectFromPath(filePath);

    if (
        pendingLaunchContext &&
        _windows.main &&
        !_windows.main.isDestroyed()
    ) {
        _windows.main.focus();
        _windows.main.webContents.send(
            "navigate-to",
            pendingLaunchContext.route
        );
    }
});

//.............................................................................

app.on("ready", () => {
    if (process.platform === "darwin") {
        ensureMacOSMediaAccess("microphone").catch(() => {});
        ensureMacOSMediaAccess("camera").catch(() => {});
    }

    if (isDevelopment) {
        import("electron-devtools-installer")
            .then((mod) => {
                const {
                    default: install,
                    REACT_DEVELOPER_TOOLS,
                    REDUX_DEVTOOLS,
                } = mod;
                [REACT_DEVELOPER_TOOLS, REDUX_DEVTOOLS].forEach((ext) =>
                    install(ext).catch(log.error)
                );
            })
            .catch(log.error);
    }

    _windows.main = createMainWindow();
    cublocksWin = _windows.main;

    // === Web Serial API Handling - ATTACHED ONLY ONCE TO MAIN SESSION ===
    const mainSession = _windows.main.webContents.session;

    mainSession.on(
        "select-serial-port",
        (event, portList, webContents, callback) => {
            event.preventDefault();

            console.log("Detected ports:", portList);

            const esp32Port = portList.find((port) => {
                const vid = Number(port.vendorId);
                const pid = Number(port.productId);

                // CH340/CH341 (most common on ESP32 dev boards)
                if (vid === 0x1a86 && (pid === 0x7523 || pid === 0x5523))
                    return true;
                // CP210x
                if (vid === 0x10c4 && pid === 0xea60) return true;
                // Native USB ESP32-S2/S3/C3/C6/H2
                if (vid === 0x303a) return true;
                // FTDI
                if (vid === 0x0403 && pid === 0x6001) return true;

                return false;
            });

            if (esp32Port) {
                console.log("Auto-selected ESP32 on", esp32Port.portId);
                callback(esp32Port.portId);
            } else {
                console.log("No ESP32 detected – showing manual selector");
                callback(""); // Show built-in picker
            }
        }
    );

    mainSession.on("serial-port-added", (event, port) => {
        console.log("Serial port added:", port);
    });

    mainSession.on("serial-port-removed", (event, port) => {
        console.log("Serial port removed:", port);
    });

    // INIT AUTO UPDATER
    initAutoUpdater();

    // USB Events (Micro:bit)
    const session = _windows.main.webContents.session;
    session.on("select-usb-device", (e, details, cb) => {
        e.preventDefault();
        deviceList = details.deviceList.filter(getIsMicroBit);
        selectedDeviceCallback = cb;
        if (!usbWindow) {
            usbWindow = createUsbWindow();
            usbWindow.on("closed", () => {
                if (selectedDeviceCallback) selectedDeviceCallback(null);
                usbWindow = null;
            });
        }
        if (!usbWindow.isDestroyed()) {
            usbWindow.webContents.send("usb-device-list", deviceList);
            usbWindow.show();
        }
    });

    session.on("usb-device-added", (_e, dev) => {
        if (getIsMicroBit(dev)) {
            deviceList.push(dev);
            if (usbWindow)
                usbWindow.webContents.send("usb-device-list", deviceList);
        }
    });

    session.on("usb-device-removed", (_e, dev) => {
        if (getIsMicroBit(dev)) {
            deviceList = deviceList.filter((d) => d.deviceId !== dev.deviceId);
            if (usbWindow)
                usbWindow.webContents.send("usb-device-list", deviceList);
        }
    });
});

// === IPC HANDLERS ===
ipcMain.on("open-about-window", () => {
    if (!_windows.main?.isDestroyed()) {
        _windows.about = createAboutWindow();
        _windows.about.show();
        _windows.about.on("closed", () => delete _windows.about);
    }
});

// === IPC HANDLERS ===
ipcMain.on("open-ai-window", () => {
    if (!_windows.main?.isDestroyed()) {
        _windows.ai = createAiWindow();
        _windows.ai.show();
        _windows.ai.on("closed", () => delete _windows.ai);
    }
});

ipcMain.on("go-to", (_e, route) => {
    if (!_windows.main || _windows.main.isDestroyed()) return;
    const wc = _windows.main.webContents;
    if (wc.isDestroyed()) return;
    wc.send("navigate-to", route);
});

// in your main Electron file

ipcMain.on("open-privacy-policy-window", async (event, sentLocale) => {
    if (_windows.main?.isDestroyed()) return;

    // Use the locale that was sent from the renderer
    // Fallback to 'en' if nothing useful was received
    let locale =
        typeof sentLocale === "string" && sentLocale.length >= 2
            ? sentLocale
            : "en";

    const isSwahili = locale.startsWith("sw");
    const privacyFile = isSwahili ? "privacy-sw.html" : "privacy-en.html";
    const titleKey = isSwahili ? "Sera ya Faragha" : "Privacy Policy";

    try {
        _windows.privacy = await createWindow({
            width: getMainWindowSize().width * 0.5 || defaultSize.width * 0.5,
            height: getMainWindowSize().height * 0.8 || defaultSize.height * 0.8,
            parent: _windows.main,
            url: privacyFile,
            title: `${packageJson.productName} - ${titleKey}`,
            resizable: false,
            minimizable: false,
            maximizable: false,
            frame: true,
            autoHideMenuBar: true,
        });

        _windows.privacy.show();
        _windows.privacy.on("closed", () => delete _windows.privacy);
    } catch (err) {
        log.error("Failed to create privacy window", err);
    }
});

ipcMain.on("open-flash-firmware-window", () => {
    if (!_windows.main?.isDestroyed()) {
        _windows.flashFirmware = createWindow({
            width: getMainWindowSize().width * 0.7 || defaultSize.width * 0.7,
            height: getMainWindowSize().height * 0.9 || defaultSize.height * 0.9,
            parent: _windows.main,
            minimizable: false,
            maximizable: false,
            autoHideMenuBar: true,
            url: "esp32core/flashfirmware.html", // your ESP flasher HTML file
            title: "Flash Firmware - Cublocks",
            modal: false, // ← Change to false (key for click-outside close)
            resizable: false,
            frame: true, // Keep title bar if you want, or false for cleaner look
            transparent: false,
            alwaysOnTop: true, // Keeps it above main window
            skipTaskbar: true, // Optional: doesn't show in taskbar/dock
            webPreferences: {
                nodeIntegration: true,
                contextIsolation: false,
            },
        });

        _windows.flashFirmware.on("ready-to-show", () => {
            if (!_windows.flashFirmware.isDestroyed())
                _windows.flashFirmware.show();
        });

        _windows.flashFirmware.on(
            "closed",
            () => delete _windows.flashFirmware
        );
    }
});

ipcMain.on("open-linkApp-window", () => {
    if (!_windows.main?.isDestroyed()) {
        _windows.linkApp = createlinkAppWindow();
        _windows.linkApp.show();
        _windows.linkApp.on("closed", () => delete _windows.linkApp);
    }
});

ipcMain.on("select-bluetooth-device", (e, id) => {
    if (selectBluetoothCallback && !isDeviceSelected) {
        isDeviceSelected = true;
        selectBluetoothCallback(id);
        selectBluetoothCallback = null;
        if (deviceWindow) deviceWindow.close();
        setTimeout(() => (isDeviceSelected = false), 0);
    }
});

ipcMain.on("cancel-bluetooth-request", () => {
    if (selectBluetoothCallback && !isDeviceSelected) {
        isDeviceSelected = true;
        selectBluetoothCallback("");
        selectBluetoothCallback = null;
        if (deviceWindow) deviceWindow.close();
        setTimeout(() => (isDeviceSelected = false), 0);
    }
});

ipcMain.on("bluetooth-pairing-response", (e, res) => {
    if (bluetoothPinCallback) bluetoothPinCallback(res);
});

ipcMain.on("usb-device-selected", (_e, msg) => {
    if (selectedDeviceCallback) {
        selectedDeviceCallback(msg);
        selectedDeviceCallback = null;
    }
    if (usbWindow) {
        usbWindow.destroy();
        usbWindow = null;
    }
});

//.................................................................................

ipcMain.handle("get-initial-launch-context", () => {
    if (!pendingLaunchContext) return null;

    // Only report where to go. The context is consumed by
    // "get-initial-project-data", which the GUI calls once it has mounted;
    // clearing it here meant double-clicked project files never loaded.
    return {
        filePath: pendingLaunchContext.filePath,
        fileType: pendingLaunchContext.fileType,
        route: pendingLaunchContext.route,
    };
});

// Renderer can now call this to get the initial file/project
ipcMain.handle("get-initial-project-data", async () => {
    if (!pendingLaunchContext) return null;

    try {
        const data = await pendingLaunchContext.data;
        return data; // Return only the data buffer for compatibility
    } catch (err) {
        log.error(`Failed to read initial project data: ${err}`);
        dialog.showErrorBox("Open Failed", err.message);
        return null;
    } finally {
        pendingLaunchContext = null; // Clear after fetch to prevent reuse
    }
});

//...........................................................................................

ipcMain.on("show-error-dialog", (_event, { title, message, detail } = {}) => {
    const win =
        _windows.main && !_windows.main.isDestroyed() ? _windows.main : null;
    const options = {
        type: "error",
        title: title || "Error",
        message: message || "Something went wrong.",
        detail: detail || "",
    };
    (win
        ? dialog.showMessageBox(win, options)
        : dialog.showMessageBox(options)
    ).catch((err) => log.error("Failed to show error dialog", err));
});

ipcMain.handle("set-window-size", (_event, minWidth, minHeight) => {
    if (cublocksWin) {
        cublocksWin.setMinimumSize(minWidth, minHeight);
    }
});

ipcMain.handle("is-packaged", () => app.isPackaged);

// --- Python tab (Robotics): files on this computer, like Thonny ---
const pythonFilters = [
    { name: "Python File", extensions: ["py"] },
    { name: "All Files", extensions: ["*"] },
];
const windowFor = (event) =>
    BrowserWindow.fromWebContents(event.sender) || undefined;

ipcMain.handle("cb-choose-folder", async (event, startFolder) => {
    const result = await dialog.showOpenDialog(windowFor(event), {
        title: "Choose a folder",
        defaultPath: startFolder || app.getPath("home"),
        properties: ["openDirectory", "createDirectory"],
    });
    return result.canceled ? null : result.filePaths[0];
});

ipcMain.handle("cb-save-python-file", async (event, defaultPath) => {
    const result = await dialog.showSaveDialog(windowFor(event), {
        title: "Save to this computer",
        defaultPath: defaultPath || app.getPath("documents"),
        filters: pythonFilters,
    });
    return result.canceled ? null : result.filePath;
});

ipcMain.handle("cb-open-python-file", async (event, startFolder) => {
    const result = await dialog.showOpenDialog(windowFor(event), {
        title: "Open from this computer",
        defaultPath: startFolder || app.getPath("documents"),
        properties: ["openFile"],
        filters: pythonFilters,
    });
    return result.canceled ? null : result.filePaths[0];
});
ipcMain.handle("get-app-path", () => app.getAppPath());

ipcMain.handle("open-dialog", (_event, opt) => {
    const response = dialog.showMessageBoxSync(cublocksWin, opt);
    return response !== opt.cancelId;
});

ipcMain.handle("launch-app", async (_event, urlScheme) => {
    return new Promise((resolve, reject) => {
        if (app.getApplicationNameForProtocol(urlScheme) === "") {
            return resolve(false);
        }
        try {
            shell
                .openExternal(urlScheme)
                .then(() => resolve(true))
                .catch(() => resolve(false));
        } catch (err) {
            reject(err);
        }
    });
});

ipcMain.handle("open-url", async (_event, url) => {
    shell.openExternal(url);
});

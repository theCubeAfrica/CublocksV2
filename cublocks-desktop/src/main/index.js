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
import MacOSMenu from "./MacOSMenu";
import log from "../common/log.js";
import packageJson from "../../package.json";
//import registerIPCHandlers from "./backend/ipc.js";

//auto updaterr
import { autoUpdater } from "electron-updater";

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

let splashfullUrl;
let roboticsfullUrl;

// 🔹  FUNCTION for updating the cublocks app:
const initAutoUpdater = () => {
    // Only run auto-update in production on supported platforms
    if (isDevelopment) {
        log.info("Auto-updater: skipped in development mode");
        return;
    }

    if (process.platform !== "win32" && process.platform !== "darwin") {
        log.info("Auto-updater: unsupported platform, skipping");
        return;
    }

    // Optional: pipe autoUpdater logs through your logger
    try {
        // autoUpdater.logger is a winston-like logger; guard in case format differs
        autoUpdater.logger = log;
        // If your log has transports, you can further configure levels here
    } catch (e) {
        // Non-fatal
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

        // Ask the user if they want to restart now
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
            // If no window, just install immediately
            autoUpdater.quitAndInstall();
        }
    });

    // With `publish` configured in electron-builder.yml (generic provider),
    // autoUpdater will read app-update.yml and know where to check.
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
                "Permission to use the camera has been denied. Scratch will not be able to take a photo or use video sensing blocks.";
            break;
        case "microphone":
            title = "Microphone Permission Denied";
            message =
                "Permission to use the microphone has been denied. Scratch will not be able to record sounds or detect loudness.";
            break;
        default:
            title = "Permission Denied";
            message = "A permission has been denied.";
    }
    const instructions =
        process.platform === "darwin"
            ? 'To change Scratch permissions, please check "Security & Privacy" in System Preferences.'
            : "To change Scratch permissions, please check your system settings and restart Scratch.";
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

const askForMediaAccess = (mediaType) => {
    return systemPreferences.askForMediaAccess
        ? systemPreferences.askForMediaAccess(mediaType)
        : true;
};

const handlePermissionRequest = async (
    webContents,
    permission,
    callback,
    details
) => {
    if (
        webContents !== _windows.main?.webContents ||
        _windows.main?.isDestroyed()
    ) {
        log.warn(
            "Permission request from non-main or destroyed window, denying"
        );
        return callback(false);
    }
    if (!details.isMainFrame) {
        log.warn("Permission request not from main frame, denying");
        return callback(false);
    }
    if (permission !== "media") {
        log.warn(`Unsupported permission: ${permission}`);
        return callback(false);
    }
    const requiredBase = makeFullUrl("");
    if (details.requestingUrl.indexOf(requiredBase) !== 0) {
        log.warn(`Invalid requesting URL: ${details.requestingUrl}`);
        return callback(false);
    }

    let askForMicrophone = false;
    let askForCamera = false;
    for (const mediaType of details.mediaTypes) {
        if (mediaType === "audio") askForMicrophone = true;
        if (mediaType === "video") askForCamera = true;
    }

    const parentWindow = _windows.main;
    if (askForMicrophone) {
        const result = await askForMediaAccess("microphone").catch(() => false);
        if (!result) {
            displayPermissionDeniedWarning(parentWindow, "microphone");
            return callback(false);
        }
    }
    if (askForCamera) {
        const result = await askForMediaAccess("camera").catch(() => false);
        if (!result) {
            displayPermissionDeniedWarning(parentWindow, "camera");
            return callback(false);
        }
    }
    log.info("Granting media permission");
    return callback(true);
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
        },
        ...options,
    });
    const webContents = window.webContents;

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

    // --- Web Serial API handling ---
    const ses = window.webContents.session;

    // Automatically grant serial permission
    ses.setPermissionCheckHandler(
        (webContents, permission) => permission === "serial"
    );

    // Or use setDevicePermissionHandler for more control
    // ses.setDevicePermissionHandler((details) => details.deviceType === 'serial');

    // Handle port selection (auto-select the first available port)
    // ses.on("select-serial-port", (event, portList, webContents, callback) => {
    //     event.preventDefault();
    //     if (portList.length > 0) {
    //         console.log("Available ports:", portList);
    //         callback(portList[0].portId); // Select first port
    //     } else {
    //         callback(""); // No port selected
    //     }
    // });

    ses.on("select-serial-port", (event, portList, webContents, callback) => {
        event.preventDefault();

        console.log("Detected ports:", portList);

        const esp32Port = portList.find((port) => {
            // Electron on Windows gives VID/PID as DECIMAL strings!
            const vidDec = port.vendorId; // e.g. "6790"
            const pidDec = port.productId; // e.g. "29987"

            // Convert to number (or keep as string, both work)
            const vid = Number(vidDec);
            const pid = Number(pidDec);

            // CH340/CH341 (by far the most common on ESP32 boards)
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
            const port = esp32Port.portId;
            console.log("Auto-selected ESP32 (CH340) on", port);
            callback(port);
        } else {
            console.log("No ESP32 detected – showing manual selector");
            callback(""); // forces the built-in port picker
        }
    });

    // Optional: react to plug/unplug (only fires after requestPort)
    ses.on("serial-port-added", (event, port) => {
        console.log("Serial port added:", port);
    });

    ses.on("serial-port-removed", (event, port) => {
        console.log("Serial port removed:", port);
    });

    webContents.on("before-input-event", (event, input) => {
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
    /* Disable selection & dragging globally */

    webContents.on("did-finish-load", () => {
        webContents.insertCSS(`
      /* Disable selection & dragging globally */
      * {
        -webkit-user-select: none !important;
        user-select: none !important;
        -webkit-user-drag: none !important;
        user-drag: none !important;
      }

      /* Re-enable selection/editing where it makes sense */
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

      /* Keep normal pointer for clickable things */
      button,
      [role="button"],
      .btn {
        cursor: pointer;
      }
    `);
    });

    /* Disable selection & dragging globally */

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
// const createAboutWindow = () =>
//     createWindow({
//         width: 400,
//         height: 400,
//         parent: _windows.main,
//         url: "about.html",
//         title: `About ${packageJson.productName}`,
//     });
const createAboutWindow = () =>
    createWindow({
        width: 400,
        height: 400,
        parent: _windows.main, // keeps it tied to the main window
        // modal: true, // important: blocks interaction with parent
        resizable: false,
        minimizable: false,
        maximizable: false,
        frame: true, // <-- frameless
        title: `About ${packageJson.productName}`,
        url: "about.html", // we'll show it when ready (optional, avoids flicker)
        autoHideMenuBar: true,
    });

const createPrivacyWindow = () =>
    createWindow({
        width: _windows.main?.width * 0.5 || defaultSize.width * 0.5,
        height: _windows.main?.height * 0.8 || defaultSize.height * 0.8,
        parent: _windows.main,
        url: "privacy.html",
        title: `${packageJson.productName} Privacy Policy`,
        // modal: true, // important: blocks interaction with parent
        resizable: false,
        minimizable: false,
        maximizable: false,
        frame: true, // <-- frameless
        autoHideMenuBar: true,
    });

const createlinkAppWindow = () => {
    log.info("Creating linkApp window");
    const window = createWindow({
        width: _windows.main?.width * 0.5 || defaultSize.width * 0.5,
        height: _windows.main?.height * 0.5 || defaultSize.height * 0.8,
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
        width: 200,
        height: 300,
        parent: _windows.main,
        modal: true,
        url: "LinkWebdist/devices.html",
    });

    window.on("ready-to-show", () => {
        if (!window.isDestroyed()) window.show();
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

const getIsProjectSave = (item) =>
    item.getMimeType() === "application/x.scratch.sb3";
const getIsMicroBit = (d) => d.vendorId === 0x0d28 && d.productId === 0x0204;

// === Main Window ===
const createMainWindow = () => {
    const window = createWindow({
        width: defaultSize.width,
        height: defaultSize.height,
        title: `${packageJson.productName} ${packageJson.version}`,
    });
    const wc = window.webContents;
    // 🔹 Web Serial API permission handling
    // wc.session.setPermissionRequestHandler(
    //     (webContents, permission, callback, details) => {
    //         if (permission === "serial") {
    //             console.log(
    //                 "Web Serial permission requested from:",
    //                 details.requestingUrl
    //             );
    //             // Allow the pop-up to appear
    //             callback(true);
    //         } else {
    //             // fallback to existing permission handler
    //             callback(false);
    //         }
    //     }
    // );
    // // 🔹 Log serial ports added/removed
    // wc.session.on("serial-port-added", (_event, port) => {
    //     console.log("Serial port added:", port);
    // });

    // wc.session.on("serial-port-removed", (_event, port) => {
    //     console.log("Serial port removed:", port);
    // });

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
            window.destroy();
            app.quit();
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

app.on("will-quit", () => telemetry.appWillClose());

if (process.platform === "win32") {
    try {
        fs.unlinkSync(
            path.join(app.getPath("userData"), "DevTools Extensions")
        );
    } catch (_) {}
}

let cublocksWin;

app.on("ready", () => {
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
    //registerIPCHandlers(cublocksWin, ipcMain, app, dialog);

    // 🔹 INIT AUTO UPDATER HERE (after main window exists)
    initAutoUpdater();

    // USB Events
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

// --- SPA-style navigation IPC ---
ipcMain.on("go-to", (_e, route) => {
    if (!_windows.main || _windows.main.isDestroyed()) return;
    const wc = _windows.main.webContents;
    if (wc.isDestroyed()) return;

    // Send route to renderer
    wc.send("navigate-to", route);
});

ipcMain.on("open-privacy-policy-window", () => {
    if (!_windows.main?.isDestroyed()) {
        _windows.privacy = createPrivacyWindow();
        _windows.privacy.show();
        _windows.privacy.on("closed", () => delete _windows.privacy);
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

// === Initial Project ===
const initialProjectDataPromise = (async () => {
    if (!argv._.length) return;
    const file = argv._[argv._.length - 1];
    try {
        return await promisify(fs.readFile)(file, null);
    } catch (e) {
        log.error(`Failed to load project: ${e}`);
        if (_windows.main) {
            dialog.showMessageBox(_windows.main, {
                type: "error",
                title: "Load Failed",
                message: `Could not load:\n${file}`,
                detail: e.message,
            });
        }
    }
})();

ipcMain.handle("get-initial-project-data", () => initialProjectDataPromise);

 // Other IPC handlers (unchanged)
    ipcMain.handle("set-window-size", (_event, minWidth, minHeight) => {
        
        if (cublocksWin) {
            cublocksWin.setMinimumSize(minWidth, minHeight);
        }
    });

   /* ipcMain.handle("confirm-close", () => {
        app.exit();
    });*/

    ipcMain.handle("is-packaged", () => app.isPackaged);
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

    
    /*cublocksWin.on("close", (event) => {
        event.preventDefault();
        cublocksWin.webContents.send("check-before-close");
    // });*/

    // ipcMain.on("remember-port", (_event, port) => {
    //     const configPath = path.join(
    //         app.getPath("userData"),
    //         "cublock-config.json"
    //     );
    //     fs.writeFileSync(
    //         configPath,
    //         JSON.stringify({ lastPort: port }, null, 2)
    //     );
    // });

    // app.on("window-all-closed", async () => {
    //     if (isOperationRunning) {
    //         await cancelOperation();
    //         await serialQueue;
    //     }
    //     try {
    //         if (board.serial && board.serial.isOpen) {
    //             await board.close();
    //         }
    //     } catch (err) {
    //         console.error("Failed to close board on exit:", err.message);
    //     }
    //     if (process.platform !== "darwin") app.quit();
    // });

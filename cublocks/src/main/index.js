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
import registerIPCHandlers from "./backend/ipc.js"; // Adjust the path if needed

// Suppress deprecation warning; this will be the default in Electron 9
app.allowRendererProcessReuse = true;

telemetry.appWasOpened();

// Global window references to prevent garbage collection
const _windows = {};
const PORT = process.env.PORT || 8601;

// Bluetooth-specific globals
let bluetoothPinCallback;
let selectBluetoothCallback;
let deviceWindow;
let isDeviceSelected = false; // Track if a device selection is in progress

// Enable connecting to Scratch Link even if DNS/Internet access is unavailable
app.commandLine.appendSwitch(
    "host-resolver-rules",
    "MAP device-manager.scratch.mit.edu 127.0.0.1"
);

const defaultSize = { width: 1280, height: 800 }; // Good for MAS screenshots

const isDevelopment = process.env.NODE_ENV !== "production";
const devToolKey =
    process.platform === "darwin"
        ? {
              alt: true, // option
              control: false,
              meta: true, // command
              shift: false,
              code: "KeyI",
          }
        : {
              alt: false,
              control: true,
              meta: false, // Windows key
              shift: true,
              code: "KeyI",
          };

let splashfullUrl;
let roboticsfullUrl;

const displayPermissionDeniedWarning = (browserWindow, permissionType) => {
    if (!browserWindow || browserWindow.isDestroyed()) {
        log.warn("Cannot show permission denied warning: window destroyed");
        return;
    }
    let title;
    let message;
    switch (permissionType) {
        case "camera":
            title = "Camera Permission Denied";
            message =
                "Permission to use the camera has been denied. " +
                "Scratch will not be able to take a photo or use video sensing blocks.";
            break;
        case "microphone":
            title = "Microphone Permission Denied";
            message =
                "Permission to use the microphone has been denied. " +
                "Scratch will not be able to record sounds or detect loudness.";
            break;
        default:
            title = "Permission Denied";
            message = "A permission has been denied.";
    }

    let instructions;
    switch (process.platform) {
        case "darwin":
            instructions =
                'To change Scratch permissions, please check "Security & Privacy" in System Preferences.';
            break;
        default:
            instructions =
                "To change Scratch permissions, please check your system settings and restart Scratch.";
            break;
    }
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
    if (search) {
        fullUrl.search = search;
    }
    const result = fullUrl.toString();
    log.info(`makeFullUrl: ${result}`);
    return result;
};

const askForMediaAccess = (mediaType) => {
    if (systemPreferences.askForMediaAccess) {
        return systemPreferences.askForMediaAccess(mediaType);
    }
    return true;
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
        switch (mediaType) {
            case "audio":
                askForMicrophone = true;
                break;
            case "video":
                askForCamera = true;
                break;
            default:
                log.warn(`Unsupported media type: ${mediaType}`);
                return callback(false);
        }
    }
    const parentWindow = _windows.main;
    if (askForMicrophone) {
        const microphoneResult = await askForMediaAccess("microphone").catch(
            (err) => {
                log.error(`Error requesting microphone access: ${err}`);
                return false;
            }
        );
        if (!microphoneResult) {
            displayPermissionDeniedWarning(parentWindow, "microphone");
            return callback(false);
        }
    }
    if (askForCamera) {
        const cameraResult = await askForMediaAccess("camera").catch((err) => {
            log.error(`Error requesting camera access: ${err}`);
            return false;
        });
        if (!cameraResult) {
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
    ...browserWindowOptions
}) => {
    log.info(`Creating window with URL: ${url}, search: ${search}`);
    const window = new BrowserWindow({
        useContentSize: true,
        show: false,
        webPreferences: {
            contextIsolation: false,
            nodeIntegration: true,
            experimentalFeatures: true, // Enables Web Serial API
        },
        ...browserWindowOptions,
    });
    const webContents = window.webContents;

    webContents.session.setPermissionRequestHandler(
        (webContents, permission, callback) => {
            if (permission === "bluetooth") {
                log.info("Granting Bluetooth permission");
                callback(true);
            } else {
                handlePermissionRequest(webContents, permission, callback, {});
            }
        }
    );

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

    webContents.on("new-window", (event, newWindowUrl) => {
        log.info(`Opening external URL: ${newWindowUrl}`);
        shell.openExternal(newWindowUrl).catch((err) => {
            log.error(`Error opening external URL: ${err}`);
        });
        event.preventDefault();
    });

    const fullUrl = makeFullUrl(url, search);
    log.info(`Loading URL: ${fullUrl}`);
    window.loadURL(fullUrl).catch((err) => {
        log.error(`Failed to load URL ${fullUrl}: ${err}`);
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

const createAboutWindow = () => {
    const window = createWindow({
        width: 400,
        height: 400,
        parent: _windows.main,
        search: "route=about",
        title: `About ${packageJson.productName}`,
    });
    return window;
};

const createPrivacyWindow = () => {
    const window = createWindow({
        width: _windows.main ? _windows.main.width * 0.8 : defaultSize.width,
        height: _windows.main ? _windows.main.height * 0.8 : defaultSize.height,
        parent: _windows.main,
        search: "route=privacy",
        title: `${packageJson.productName} Privacy Policy`,
    });
    return window;
};

const createlinkAppWindow = () => {
    log.info("Creating linkApp window");
    const window = createWindow({
        width: _windows.main ? _windows.main.width * 0.8 : defaultSize.width,
        height: _windows.main ? _windows.main.height * 0.8 : defaultSize.height,
        parent: _windows.main,
        url: "LinkWebdist/index.html",
        title: `${packageJson.productName} linkApp`,
    });
    const webContents = window.webContents;

    webContents.on("select-bluetooth-device", (event, deviceList, callback) => {
        event.preventDefault();
        log.info(
            `select-bluetooth-device event triggered with ${deviceList.length} devices`
        );
        if (isDeviceSelected) {
            log.warn("Device selection already in progress, ignoring");
            return;
        }

        selectBluetoothCallback = callback;
        log.info(
            "Available Bluetooth devices:",
            JSON.stringify(deviceList, null, 2)
        );

        if (!deviceWindow) {
            deviceWindow = createBluetoothWindow();
        } else {
            log.info("Reusing existing deviceWindow");
            if (!deviceWindow.isDestroyed()) {
                deviceWindow.show();
            }
        }

        if (deviceWindow && !deviceWindow.isDestroyed()) {
            deviceWindow.webContents.send("bluetooth-device-list", deviceList);
        }
    });

    webContents.session.setBluetoothPairingHandler((details, callback) => {
        log.info(
            "Bluetooth pairing request:",
            JSON.stringify(details, null, 2)
        );
        bluetoothPinCallback = callback;
        if (!window.isDestroyed()) {
            webContents.send("bluetooth-pairing-request", details);
        }
    });

    return window;
};

const createBluetoothWindow = () => {
    log.info("Creating Bluetooth device selection window");
    const window = createWindow({
        width: 400,
        height: 300,
        parent: _windows.main,
        modal: true,
        url: "LinkWebdist/devices.html",
    });

    const fullUrl = makeFullUrl("LinkWebdist/devices.html");
    log.info(`Loading Bluetooth window URL: ${fullUrl}`);

    window.on("ready-to-show", () => {
        log.info("Bluetooth window ready to show");
        if (!window.isDestroyed()) {
            window.show();
        }
    });

    window.on("closed", () => {
        log.info("Bluetooth window closed");
        if (!isDeviceSelected) {
            selectBluetoothCallback?.("");
            selectBluetoothCallback = null;
            isDeviceSelected = false;
        }
        deviceWindow = null;
    });

    window.webContents.on(
        "did-fail-load",
        (event, errorCode, errorDescription) => {
            log.error(
                `Failed to load devices.html: ${errorCode} - ${errorDescription}`
            );
            if (_windows.main && !_windows.main.isDestroyed()) {
                dialog
                    .showMessageBox(_windows.main, {
                        type: "error",
                        title: "Failed to Load Bluetooth Window",
                        message:
                            "Could not load the Bluetooth device selection window.",
                        detail: errorDescription,
                    })
                    .catch((err) => {
                        log.error(
                            `Error showing Bluetooth error dialog: ${err}`
                        );
                    });
            }
        }
    );

    return window;
};

const createUsbWindow = () => {
    log.info("Creating USB window");
    const window = createWindow({
        width: 400,
        height: 300,
        parent: _windows.main,
        search: "route=usb",
        modal: true,
        frame: false,
    });
    return window;
};

const getIsProjectSave = (downloadItem) => {
    switch (downloadItem.getMimeType()) {
        case "application/x.scratch.sb3":
            return true;
    }
    return false;
};

const createMainWindow = () => {
    const window = createWindow({
        width: defaultSize.width,
        height: defaultSize.height,
        title: `${packageJson.productName} ${packageJson.version}`,
    });
    const webContents = window.webContents;

    webContents.session.on(
        "will-download",
        (willDownloadEvent, downloadItem) => {
            const isProjectSave = getIsProjectSave(downloadItem);
            const itemPath = downloadItem.getFilename();
            const baseName = path.basename(itemPath);
            const extName = path.extname(baseName);
            const options = {
                defaultPath: baseName,
            };
            if (extName) {
                const extNameNoDot = extName.replace(/^\./, "");
                options.filters = [getFilterForExtension(extNameNoDot)];
            }
            const userChosenPath = dialog.showSaveDialogSync(window, options);
            if (userChosenPath) {
                const userBaseName = path.basename(userChosenPath);
                const tempPath = path.join(app.getPath("temp"), userBaseName);

                downloadItem.setSavePath(tempPath);

                downloadItem.on("done", async (doneEvent, doneState) => {
                    try {
                        if (doneState !== "completed") {
                            throw new Error(`save ${doneState}`);
                        }
                        await fs.move(tempPath, userChosenPath, {
                            overwrite: true,
                        });
                        if (isProjectSave && !window.isDestroyed()) {
                            const newProjectTitle = path.basename(
                                userChosenPath,
                                extName
                            );
                            webContents.send("setTitleFromSave", {
                                title: newProjectTitle,
                            });
                            telemetry.projectSaveCompleted(newProjectTitle);
                        }
                    } catch (e) {
                        if (isProjectSave) {
                            telemetry.projectSaveCanceled();
                        }
                        if (!window.isDestroyed()) {
                            await dialog
                                .showMessageBox(window, {
                                    type: "error",
                                    title: "Failed to save project",
                                    message: `Save failed:\n${userChosenPath}`,
                                    detail: e.message,
                                })
                                .catch((err) => {
                                    log.error(
                                        `Error showing save error dialog: ${err}`
                                    );
                                });
                        }
                        fs.exists(tempPath).then((exists) => {
                            if (exists) {
                                fs.unlink(tempPath).catch((err) => {
                                    log.error(
                                        `Error unlinking temp file: ${err}`
                                    );
                                });
                            }
                        });
                    }
                });
            } else {
                downloadItem.cancel();
                if (isProjectSave) {
                    telemetry.projectSaveCanceled();
                }
            }
        }
    );

    // Add flag to prevent multiple close attempts
    let isClosing = false;
    window.on("close", (event) => {
        if (isClosing || window.isDestroyed()) {
            log.info("Close already in progress or window destroyed, ignoring");
            return;
        }
        isClosing = true;
        log.info("Main window close requested");
        const choice = dialog.showMessageBoxSync(window, {
            title: packageJson.productName,
            type: "question",
            message: "Leave Cublocks?",
            detail: "Any unsaved changes will be lost.",
            buttons: ["Stay", "Leave"],
            cancelId: 0,
            defaultId: 0,
        });
        if (choice === 0) {
            log.info("User chose to stay, preventing close");
            event.preventDefault();
            isClosing = false;
        } else {
            log.info("User chose to leave, allowing close");
            window.destroy();
            app.quit();
            isClosing = false;
        }
    });

    window.once("ready-to-show", () => {
        log.info("Main window ready to show");
        if (!window.isDestroyed()) {
            window.show();
        }
    });

    window.on("closed", () => {
        log.info("Main window closed");
        // Clear IPC listeners to prevent late calls
        ipcMain.removeAllListeners("open-splash-window");
        ipcMain.removeAllListeners("go-to");
        ipcMain.removeAllListeners("open-about-window");
        ipcMain.removeAllListeners("open-privacy-policy-window");
        ipcMain.removeAllListeners("open-linkApp-window");
        ipcMain.removeAllListeners("select-bluetooth-device");
        ipcMain.removeAllListeners("cancel-bluetooth-request");
        ipcMain.removeAllListeners("bluetooth-pairing-response");
        ipcMain.removeAllListeners("usb-device-selected");
    });

    return window;
};

if (process.platform === "darwin") {
    const osxMenu = Menu.buildFromTemplate(MacOSMenu(app));
    Menu.setApplicationMenu(osxMenu);
} else {
    Menu.setApplicationMenu(null);
}

app.on("window-all-closed", () => {
    log.info(
        `All windows closed, quitting app. Open windows: ${
            BrowserWindow.getAllWindows().length
        }`
    );
    // Log remaining windows
    BrowserWindow.getAllWindows().forEach((win) => {
        log.info(`Remaining window: ${win.webContents.getURL()}`);
    });
    // Destroy all windows explicitly
    Object.keys(_windows).forEach((key) => {
        if (_windows[key] && !_windows[key].isDestroyed()) {
            log.info(`Destroying window: ${key}`);
            _windows[key].destroy();
            delete _windows[key];
        }
    });
    if (deviceWindow && !deviceWindow.isDestroyed()) {
        log.info("Destroying Bluetooth device window");
        deviceWindow.destroy();
        deviceWindow = null;
    }
    if (usbWindow && !usbWindow.isDestroyed()) {
        log.info("Destroying USB window");
        usbWindow.destroy();
        usbWindow = null;
    }
    log.info(
        `Final open windows count: ${BrowserWindow.getAllWindows().length}`
    );
    app.quit();
});

app.on("will-quit", () => {
    log.info("App will quit");
    telemetry.appWillClose();
});

if (process.platform === "win32") {
    const appUserDataPath = app.getPath("userData");
    const devToolsExtensionsPath = path.join(
        appUserDataPath,
        "DevTools Extensions"
    );
    try {
        fs.unlinkSync(devToolsExtensionsPath);
    } catch (_) {}
}

// USB-related globals for lazy loading
let usbWindow = null;
const getIsMicroBit = (device) =>
    device.vendorId === 0x0d28 && device.productId === 0x0204;
let deviceList = [];
let selectedDeviceCallback;

let cublocksWin;

app.on("ready", () => {
    log.info("App ready, creating main window");
    if (isDevelopment) {
        import("electron-devtools-installer")
            .then((importedModule) => {
                const { default: installExtension, ...devToolsExtensions } =
                    importedModule;
                const extensionsToInstall = [
                    devToolsExtensions.REACT_DEVELOPER_TOOLS,
                    devToolsExtensions.REDUX_DEVTOOLS,
                ];
                for (const extension of extensionsToInstall) {
                    installExtension(extension).then(
                        (extensionName) =>
                            log(`Installed dev extension: ${extensionName}`),
                        (errorMessage) =>
                            log.error(
                                `Error installing dev extension: ${errorMessage}`
                            )
                    );
                }
            })
            .catch((err) => {
                log.error(`Failed to load electron-devtools-installer: ${err}`);
            });
    }

    _windows.main = createMainWindow();
     
    cublocksWin = _windows.main;
    try {
        registerIPCHandlers(cublocksWin, ipcMain, app, dialog);
    } catch (err) {
        log.error(`Error in registerIPCHandlers: ${err}`);
    }
    _windows.main.on("closed", () => {
        log.info("Main window closed");
         delete _windows.main;
    });

    // USB event listeners (lazy creation)
    _windows.main.webContents.session.on(
        "select-usb-device",
        (event, details, callback) => {
            event.preventDefault();
            log.info(
                `select-usb-device event triggered with ${details.deviceList.length} devices`
            );
            deviceList = details.deviceList.filter(getIsMicroBit);
            selectedDeviceCallback = callback;

            if (!usbWindow) {
                usbWindow = createUsbWindow();

                usbWindow.on("closed", () => {
                    log.info("USB window closed");
                    if (selectedDeviceCallback) {
                        selectedDeviceCallback(null);
                        selectedDeviceCallback = null;
                    }
                    usbWindow = null;
                });
            }

            if (!usbWindow.isDestroyed()) {
                usbWindow.webContents.send("usb-device-list", deviceList);
                usbWindow.show();
            }
        }
    );

    _windows.main.webContents.session.on(
        "usb-device-added",
        (_event, device) => {
            if (!getIsMicroBit(device)) return;
            log.info(`USB device added: ${device.deviceName}`);
            deviceList.push(device);
            if (usbWindow && !usbWindow.isDestroyed()) {
                usbWindow.webContents.send("usb-device-list", deviceList);
            }
        }
    );

    _windows.main.webContents.session.on(
        "usb-device-removed",
        (_event, device) => {
            if (!getIsMicroBit(device)) return;
            log.info(`USB device removed: ${device.deviceName}`);
            deviceList = deviceList.filter(
                (existing) => existing.deviceId !== device.deviceId
            );
            if (usbWindow && !usbWindow.isDestroyed()) {
                usbWindow.webContents.send("usb-device-list", deviceList);
            }
        }
    );
});

ipcMain.on("open-about-window", () => {
    if (!_windows.main || _windows.main.isDestroyed()) {
        log.warn("Main window destroyed, cannot open about window");
        return;
    }
    log.info("Opening about window");
    _windows.about = createAboutWindow();
    _windows.about.show();
    _windows.about.on("closed", () => {
        log.info("About window closed");
        delete _windows.about;
    });
});

ipcMain.on("open-splash-window", () => {
    if (!_windows.main || _windows.main.isDestroyed()) {
        log.warn("Main window not defined or destroyed, cannot open splash");
        return;
    }
    log.info("Opening splash window");
    const search = "route=splash";
    const url = "index.html";
    const fullUrl = makeFullUrl(url, search);
    splashfullUrl = fullUrl;
    log.info(`Navigating to splash URL: ${splashfullUrl}`);
    _windows.main.loadURL(splashfullUrl).catch((err) => {
        log.error(`Failed to load splash URL: ${err}`);
    });
});

ipcMain.on("go-to", (_event, mode) => {
    if (!_windows.main || _windows.main.isDestroyed()) {
        log.warn("Main window not defined or destroyed, cannot navigate");
        return;
    }
    log.info(`Navigating to mode: ${mode}`);
    let search;
    if (mode === "G") {
        search = "route=app";
        const url = "index.html";
        const fullUrl = makeFullUrl(url, search);
        splashfullUrl = fullUrl;
        log.info(`Navigating to app URL: ${splashfullUrl}`);
        _windows.main.loadURL(splashfullUrl).catch((err) => {
            log.error(`Failed to load app URL: ${err}`);
        });
    }
    if (mode === "P") {
        search = "route=robotics";
        const url = "index.html";
        const fullUrl = makeFullUrl(url, search);
        roboticsfullUrl = fullUrl;
        log.info(`Navigating to robotics URL: ${roboticsfullUrl}`);
        _windows.main.loadURL(roboticsfullUrl).catch((err) => {
            log.error(`Failed to load robotics URL: ${err}`);
        });
    }
    if (mode === "splash") {
        search = "route=splash";
        const url = "index.html";
        const fullUrl = makeFullUrl(url, search);
        splashfullUrl = fullUrl;
        log.info(`Navigating to splash URL: ${splashfullUrl}`);
        _windows.main.loadURL(splashfullUrl).catch((err) => {
            log.error(`Failed to load splash URL: ${err}`);
        });
    }
});

ipcMain.on("open-privacy-policy-window", () => {
    if (!_windows.main || _windows.main.isDestroyed()) {
        log.warn("Main window destroyed, cannot open privacy policy window");
        return;
    }
    log.info("Opening privacy policy window");
    _windows.privacy = createPrivacyWindow();
    _windows.privacy.show();
    _windows.privacy.on("closed", () => {
        log.info("Privacy window closed");
        delete _windows.privacy;
    });
});

ipcMain.on("open-linkApp-window", () => {
    if (!_windows.main || _windows.main.isDestroyed()) {
        log.warn("Main window destroyed, cannot open linkApp window");
        return;
    }
    log.info("Opening linkApp window");
    _windows.linkApp = createlinkAppWindow();
    _windows.linkApp.show();
    _windows.linkApp.on("closed", () => {
        log.info("linkApp window closed");
        delete _windows.linkApp;
    });
});

ipcMain.on("select-bluetooth-device", (event, deviceId) => {
    log.info(`Received select-bluetooth-device: ${deviceId}`);
    if (selectBluetoothCallback && !isDeviceSelected) {
        isDeviceSelected = true;
        selectBluetoothCallback(deviceId);
        selectBluetoothCallback = null;
        if (deviceWindow && !deviceWindow.isDestroyed()) {
            deviceWindow.close();
            deviceWindow = null;
        }
        setTimeout(() => {
            isDeviceSelected = false;
            log.info("Reset isDeviceSelected for future scans");
        }, 0);
    } else {
        log.warn(
            "select-bluetooth-device ignored: no callback or selection in progress"
        );
    }
});

ipcMain.on("cancel-bluetooth-request", (event) => {
    log.info("Received cancel-bluetooth-request");
    if (selectBluetoothCallback && !isDeviceSelected) {
        isDeviceSelected = true;
        selectBluetoothCallback("");
        selectBluetoothCallback = null;
        if (deviceWindow && !deviceWindow.isDestroyed()) {
            deviceWindow.close();
            deviceWindow = null;
        }
        setTimeout(() => {
            isDeviceSelected = false;
            log.info("Reset isDeviceSelected after cancellation");
        }, 0);
    } else {
        log.warn(
            "cancel-bluetooth-request ignored: no callback or selection in progress"
        );
    }
});

ipcMain.on("bluetooth-pairing-response", (event, response) => {
    log.info(
        "Received bluetooth-pairing-response:",
        JSON.stringify(response, null, 2)
    );
    if (bluetoothPinCallback) {
        bluetoothPinCallback(response);
    }
});

ipcMain.on("usb-device-selected", (_event, message) => {
    log.info(`Received usb-device-selected: ${message}`);
    if (selectedDeviceCallback) {
        selectedDeviceCallback(message);
        selectedDeviceCallback = null;
    }
    if (usbWindow && !usbWindow.isDestroyed()) {
        log.info("Destroying USB window after selection");
        usbWindow.destroy();
        usbWindow = null;
    }
});

const initialProjectDataPromise = (async () => {
    if (argv._.length === 0) {
        return;
    }
    if (argv._.length > 1) {
        log.warn(
            `Expected 1 command line argument but received ${argv._.length}.`
        );
    }
    const projectPath = argv._[argv._.length - 1];
    try {
        const projectData = await promisify(fs.readFile)(projectPath, null);
        return projectData;
    } catch (e) {
        log.error(`Error loading project data: ${e}`);
        if (_windows.main && !_windows.main.isDestroyed()) {
            dialog
                .showMessageBox(_windows.main, {
                    type: "error",
                    title: "Failed to load project",
                    message: `Could not load project from file:\n${projectPath}`,
                    detail: e.message,
                })
                .catch((err) => {
                    log.error(
                        `Error showing project load error dialog: ${err}`
                    );
                });
        }
    }
})();

ipcMain.handle("get-initial-project-data", () => initialProjectDataPromise);

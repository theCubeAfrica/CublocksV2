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

    dialog.showMessageBox(browserWindow, { type: "warning", title, message });
};

const makeFullUrl = (url, search = null) => {
    const baseUrl = isDevelopment
        ? `http://localhost:${PORT}/`
        : `file://${path.join(__dirname, "../renderer")}/`;
    const fullUrl = new URL(url, baseUrl);
    if (search) {
        fullUrl.search = search;
    }
    return fullUrl.toString();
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
    if (webContents !== _windows.main.webContents) {
        return callback(false);
    }
    if (!details.isMainFrame) {
        return callback(false);
    }
    if (permission !== "media") {
        return callback(false);
    }
    const requiredBase = makeFullUrl("");
    if (details.requestingUrl.indexOf(requiredBase) !== 0) {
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
                return callback(false);
        }
    }
    const parentWindow = _windows.main;
    if (askForMicrophone) {
        const microphoneResult = await askForMediaAccess("microphone");
        if (!microphoneResult) {
            displayPermissionDeniedWarning(parentWindow, "microphone");
            return callback(false);
        }
    }
    if (askForCamera) {
        const cameraResult = await askForMediaAccess("camera");
        if (!cameraResult) {
            displayPermissionDeniedWarning(parentWindow, "camera");
            return callback(false);
        }
    }
    return callback(true);
};

const createWindow = ({
    search = "route=splash",
    url = "index.html",
    ...browserWindowOptions
}) => {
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
                log.info("Granting Bluetooth permission"); // Debug log
                callback(true); // Grant Bluetooth permission
            } else {
                handlePermissionRequest(webContents, permission, callback, {}); // Fallback to existing handler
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
            webContents.openDevTools({ mode: "detach", activate: true });
        }
    });

    webContents.on("new-window", (event, newWindowUrl) => {
        shell.openExternal(newWindowUrl);
        event.preventDefault();
    });

    const fullUrl = makeFullUrl(url, search);
    window.loadURL(fullUrl);
    window.once("ready-to-show", () => {
        webContents.send("ready-to-show");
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
    log.info("Creating linkApp window"); // Debug log
    const window = createWindow({
        width: _windows.main ? _windows.main.width * 0.8 : defaultSize.width,
        height: _windows.main ? _windows.main.height * 0.8 : defaultSize.height,
        parent: _windows.main,
        url: "LinkWebdist/index.html",
        title: `${packageJson.productName} linkApp`,
    });
    const webContents = window.webContents;

    // Bluetooth device selection handler
    webContents.on("select-bluetooth-device", (event, deviceList, callback) => {
        event.preventDefault();
        log.info(
            `select-bluetooth-device event triggered with ${deviceList.length} devices`
        ); // Debug log
        if (isDeviceSelected) {
            log.warn("Device selection already in progress, ignoring"); // Debug log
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
            log.info("Reusing existing deviceWindow"); // Debug log
            deviceWindow.show(); // Ensure existing window is visible
        }

        // Send device list to the window
        deviceWindow.webContents.send("bluetooth-device-list", deviceList);
    });

    // Bluetooth pairing handler
    webContents.session.setBluetoothPairingHandler((details, callback) => {
        log.info(
            "Bluetooth pairing request:",
            JSON.stringify(details, null, 2)
        ); // Debug log
        bluetoothPinCallback = callback;
        webContents.send("bluetooth-pairing-request", details);
    });

    // Open DevTools for debugging (remove in production)
    //webContents.openDevTools();

    return window;
};

const createBluetoothWindow = () => {
    log.info("Creating Bluetooth device selection window"); // Debug log
    const window = createWindow({
        width: 400,
        height: 300,
        parent: _windows.main,
        modal: true,
        //frame: false,
        url: "LinkWebdist/devices.html", // Load devices.html for Bluetooth device selection
    });

    const fullUrl = makeFullUrl("LinkWebdist/devices.html");
    log.info(`Loading Bluetooth window URL: ${fullUrl}`); // Debug URL

    window.on("ready-to-show", () => {
        log.info("Bluetooth window ready to show"); // Debug log
        window.show(); // Explicitly show the window
    });

    window.on("closed", () => {
        log.info("Bluetooth window closed"); // Debug log
        if (!isDeviceSelected) {
            selectBluetoothCallback?.("");
            selectBluetoothCallback = null;
            isDeviceSelected = false;
        }
        deviceWindow = null; // Clear reference
    });

    window.webContents.on(
        "did-fail-load",
        (event, errorCode, errorDescription) => {
            log.error(
                `Failed to load devices.html: ${errorCode} - ${errorDescription}`
            ); // Debug load errors
            dialog.showMessageBox(_windows.main, {
                type: "error",
                title: "Failed to Load Bluetooth Window",
                message:
                    "Could not load the Bluetooth device selection window.",
                detail: errorDescription,
            });
        }
    );

    return window;
};

const createUsbWindow = () => {
    const window = createWindow({
        width: 400,
        height: 300,
        parent: _windows.main,
        search: "route=usb",
        modal: true,
        frame: false,
    });

    const getIsMicroBit = (device) =>
        device.vendorId === 0x0d28 && device.productId === 0x0204;
    let deviceList = [];
    let selectedDeviceCallback;

    _windows.main.webContents.session.on(
        "select-usb-device",
        (event, details, callback) => {
            deviceList = details.deviceList.filter(getIsMicroBit);
            selectedDeviceCallback = callback;

            window.webContents.send("usb-device-list", deviceList);
            window.show();

            event.preventDefault();
        }
    );

    _windows.main.webContents.session.on(
        "usb-device-added",
        (_event, device) => {
            if (!getIsMicroBit(device)) return;
            deviceList.push(device);
            window.webContents.send("usb-device-list", deviceList);
        }
    );

    _windows.main.webContents.session.on(
        "usb-device-removed",
        (_event, device) => {
            if (!getIsMicroBit(device)) return;
            deviceList = deviceList.filter(
                (existing) => existing.deviceId !== device.deviceId
            );
            window.webContents.send("usb-device-list", deviceList);
        }
    );

    ipcMain.on("usb-device-selected", (_event, message) => {
        selectedDeviceCallback(message);
        window.hide();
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
                        if (isProjectSave) {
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
                        await dialog.showMessageBox(window, {
                            type: "error",
                            title: "Failed to save project",
                            message: `Save failed:\n${userChosenPath}`,
                            detail: e.message,
                        });
                        fs.exists(tempPath).then((exists) => {
                            if (exists) {
                                fs.unlink(tempPath);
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

    webContents.on("will-prevent-unload", (ev) => {
        const choice = dialog.showMessageBoxSync(window, {
            title: packageJson.productName,
            type: "question",
            message: "Leave Scratch?",
            detail: "Any unsaved changes will be lost.",
            buttons: ["Stay", "Leave"],
            cancelId: 0,
            defaultId: 0,
        });
        const shouldQuit = choice === 1;
        if (shouldQuit) {
            ev.preventDefault();
        }
    });

    window.once("ready-to-show", () => {
        window.show();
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
    app.quit();
});

app.on("will-quit", () => {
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

let splashWindow;
let roboticsWindow;

app.on("ready", () => {
    if (isDevelopment) {
        import("electron-devtools-installer").then((importedModule) => {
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
        });
    }

    _windows.main = createMainWindow();
    splashWindow = _windows.main;
    roboticsWindow = _windows.main;
    registerIPCHandlers(splashWindow, roboticsWindow, ipcMain, app, dialog);
    _windows.main.on("closed", () => {
        delete _windows.main;
    });

    _windows.usb = createUsbWindow();
});

ipcMain.on("open-about-window", () => {
    _windows.about = createAboutWindow();
    _windows.about.show();
    _windows.about.on("closed", () => {
        delete _windows.about;
    });
});

ipcMain.on("open-splash-window", () => {
    const search = "route=splash";
    const url = "index.html";
    const fullUrl = makeFullUrl(url, search);
    splashfullUrl = fullUrl;
    console.log(splashfullUrl);
    splashWindow.loadURL(splashfullUrl);
});

ipcMain.on("go-to", (_event, mode) => {
    let search;
    if (mode == "G") {
        search = "route=app";
        const url = "index.html";
        const fullUrl = makeFullUrl(url, search);
        splashfullUrl = fullUrl;
        console.log(splashfullUrl);
        splashWindow.loadURL(splashfullUrl);
    }
    if (mode == "P") {
        search = "route=robotics";
        const url = "index.html";
        const fullUrl = makeFullUrl(url, search);
        roboticsfullUrl = fullUrl;
        console.log(roboticsfullUrl);
        roboticsWindow.loadURL(roboticsfullUrl);
    }
    if (mode == "splash") {
        search = "route=splash";
        const url = "index.html";
        const fullUrl = makeFullUrl(url, search);
        splashfullUrl = fullUrl;
        console.log(splashfullUrl);
        splashWindow.loadURL(splashfullUrl);
    }
});

ipcMain.on("open-privacy-policy-window", () => {
    _windows.privacy = createPrivacyWindow();
    _windows.privacy.show();
    _windows.privacy.on("closed", () => {
        delete _windows.privacy;
    });
});

ipcMain.on("open-linkApp-window", () => {
    _windows.linkApp = createlinkAppWindow();
    _windows.linkApp.show();
    _windows.linkApp.on("closed", () => {
        delete _windows.linkApp;
    });
});

ipcMain.on("select-bluetooth-device", (event, deviceId) => {
    log.info(`Received select-bluetooth-device: ${deviceId}`); // Debug log
    if (selectBluetoothCallback && !isDeviceSelected) {
        isDeviceSelected = true;
        selectBluetoothCallback(deviceId);
        selectBluetoothCallback = null;
        if (deviceWindow) {
            deviceWindow.close();
            deviceWindow = null;
        }
        setTimeout(() => {
            isDeviceSelected = false;
            log.info("Reset isDeviceSelected for future scans"); // Debug log
        }, 0);
    } else {
        log.warn(
            "select-bluetooth-device ignored: no callback or selection in progress"
        ); // Debug log
    }
});

ipcMain.on("cancel-bluetooth-request", (event) => {
    log.info("Received cancel-bluetooth-request"); // Debug log
    if (selectBluetoothCallback && !isDeviceSelected) {
        isDeviceSelected = true;
        selectBluetoothCallback("");
        selectBluetoothCallback = null;
        if (deviceWindow) {
            deviceWindow.close();
            deviceWindow = null;
        }
        setTimeout(() => {
            isDeviceSelected = false;
            log.info("Reset isDeviceSelected after cancellation"); // Debug log
        }, 0);
    } else {
        log.warn(
            "cancel-bluetooth-request ignored: no callback or selection in progress"
        ); // Debug log
    }
});

ipcMain.on("bluetooth-pairing-response", (event, response) => {
    log.info(
        "Received bluetooth-pairing-response:",
        JSON.stringify(response, null, 2)
    ); // Debug log
    if (bluetoothPinCallback) {
        bluetoothPinCallback(response);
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
        dialog.showMessageBox(_windows.main, {
            type: "error",
            title: "Failed to load project",
            message: `Could not load project from file:\n${projectPath}`,
            detail: e.message,
        });
    }
})();

ipcMain.handle("get-initial-project-data", () => initialProjectDataPromise);

import { app, ipcMain } from "electron";
import defaultsDeep from "lodash.defaultsdeep";
import packageJson from "../../package.json";

import TelemetryClient from "./telemetry/TelemetryClient";

const EVENT_TEMPLATE = {
    version: packageJson.version,
    projectName: "",
    language: "",
    metadata: {
        scriptCount: -1,
        spriteCount: -1,
        variablesCount: -1,
        blocksCount: -1,
        costumesCount: -1,
        listsCount: -1,
        soundsCount: -1,
    },
};

const APP_ID = "cublocks-desktop";
const HEARTBEAT_MS = 2 * 60 * 1000; // "still here" signal while the app is open
// Longest the app waits for "app closed" to be sent. The window is already
// hidden by then, so the wait isn't noticed. Each send opens a new secure
// connection, which over slower internet took more than 2 seconds.
const CLOSE_WAIT_MS = 8000;
const APP_VERSION = app.getVersion();
const APP_INFO = Object.freeze({
    projectName: `${APP_ID} ${APP_VERSION}`,
});

class ScratchDesktopTelemetry {
    constructor() {
        this._telemetryClient = new TelemetryClient({
            serverURL: "https://cublockstelemetry.thecubeafrica.com",
            //serverURL: "http://127.0.0.1:3000/",
        });
    }

    get didOptIn() {
        return this._telemetryClient.didOptIn;
    }
    set didOptIn(value) {
        this._telemetryClient.didOptIn = value;
    }

    appWasOpened() {
        this._telemetryClient.addEvent("app::open", {
            ...EVENT_TEMPLATE,
            ...APP_INFO,
        });
        // "Still here" signal every 2 minutes, so the dashboard's "Online now"
        // drops a computer that was switched off, crashed or lost internet.
        // Not stored on the server and not queued when offline.
        if (!this._heartbeat) {
            this._heartbeat = setInterval(() => {
                this._telemetryClient
                    .sendNow("app::heartbeat", { version: EVENT_TEMPLATE.version }, 10000)
                    .catch(() => {});
            }, HEARTBEAT_MS);
            if (this._heartbeat.unref) this._heartbeat.unref();
        }
    }

    /**
     * Records "app closed". Called from the window "close" handler and from
     * app "before-quit"; only one close per session. Returns a promise that
     * resolves once the server has it, or after at most CLOSE_WAIT_MS, so the
     * app can wait for it before quitting (otherwise it never arrived and the
     * computer stayed "online" on the dashboard).
     */
    appWillClose() {
        if (this._closePromise) return this._closePromise;
        if (this._heartbeat) {
            clearInterval(this._heartbeat);
            this._heartbeat = null;
        }
        const fields = { ...EVENT_TEMPLATE, ...APP_INFO };
        this._closePromise = this._telemetryClient
            .sendNow("app::close", fields, CLOSE_WAIT_MS)
            .then((sent) => {
                // Offline or too slow: keep it and send it next time
                if (!sent) this._telemetryClient.addEvent("app::close", fields);
            })
            .catch(() => {});
        return this._closePromise;
    }

    get closeRecorded() {
        return !!this._closePromise;
    }

    projectDidLoad(metadata = {}) {
        this._telemetryClient.addEvent(
            "project::load",
            this._buildMetadata(metadata)
        );
    }

    projectDidSave(metadata = {}) {
        // Since the save dialog appears on the main process the GUI does not wait for the actual save to complete.
        // That means the GUI sends this event before we know the file name used for the save, which is where the new
        // project title comes from. Instead, just hold on to this metadata pending a `projectSaveCompleted` event
        // from the save code on the main process. If the user cancels the save this data will be cleared.
        this._pendingProjectSave = metadata;
    }

    projectSaveCompleted(newProjectTitle) {
        // If the GUI never sent projectDidSave, metadata is null; without this
        // guard the TypeError made a successful save show "Save Failed".
        const metadata = this._pendingProjectSave || {};
        this._pendingProjectSave = null;

        metadata.projectName = newProjectTitle;
        this._telemetryClient.addEvent(
            "project::save",
            this._buildMetadata(metadata)
        );
    }

    projectSaveCanceled() {
        this._pendingProjectSave = null;
    }

    projectWasCreated(metadata = {}) {
        this._telemetryClient.addEvent(
            "project::create",
            this._buildMetadata(metadata)
        );
    }

    projectWasUploaded(metadata = {}) {
        this._telemetryClient.addEvent(
            "project::upload",
            this._buildMetadata(metadata)
        );
    }

    _buildMetadata(metadata) {
        const { projectName, language, ...codeMetadata } = metadata;
        return defaultsDeep(
            {
                projectName,
                language,
                metadata: codeMetadata,
            },
            EVENT_TEMPLATE
        );
    }
}

// make a singleton so it's easy to share across both Electron processes
const scratchDesktopTelemetrySingleton = new ScratchDesktopTelemetry();

// `handle` works with `invoke`
ipcMain.handle(
    "getTelemetryDidOptIn",
    () => scratchDesktopTelemetrySingleton.didOptIn
);
// `on` works with `sendSync` (and `send`)
ipcMain.on("getTelemetryDidOptIn", (event) => {
    event.returnValue = scratchDesktopTelemetrySingleton.didOptIn;
});
ipcMain.on("setTelemetryDidOptIn", (event, arg) => {
    scratchDesktopTelemetrySingleton.didOptIn = arg;
});
ipcMain.on("projectDidLoad", (event, arg) => {
    scratchDesktopTelemetrySingleton.projectDidLoad(arg);
});
ipcMain.on("projectDidSave", (event, arg) => {
    scratchDesktopTelemetrySingleton.projectDidSave(arg);
});
ipcMain.on("projectWasCreated", (event, arg) => {
    scratchDesktopTelemetrySingleton.projectWasCreated(arg);
});
ipcMain.on("projectWasUploaded", (event, arg) => {
    scratchDesktopTelemetrySingleton.projectWasUploaded(arg);
});

export default scratchDesktopTelemetrySingleton;

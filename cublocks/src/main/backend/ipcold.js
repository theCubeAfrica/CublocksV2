const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const { shell } = require("electron");

const serial = require("./serial.js").sharedInstance;

const {
    openFolderDialog,
    listFolder,
    ilistFolder,
    getAllFiles,
} = require("./helpers.js");

module.exports = function registerIPCHandlers(
    frankWindow,
    ipcMain,
    app,
    dialog
) {
    serial.frankWindow = frankWindow; // Required to send callback messages to renderer

    ipcMain.handle("open-folder", async () => {
        const folder = await openFolderDialog(frankWindow);
        return folder
            ? { folder, files: listFolder(folder) }
            : { folder: null, files: [] };
    });

    ipcMain.handle("list-files", async (_event, folder) =>
        folder ? listFolder(folder) : []
    );
    ipcMain.handle("ilist-files", async (_event, folder) =>
        folder ? ilistFolder(folder) : []
    );
    ipcMain.handle("ilist-all-files", (_event, folder) =>
        folder ? getAllFiles(folder) : []
    );
    ipcMain.handle("load-file", (_event, filePath) =>
        fs.readFileSync(filePath)
    );
    ipcMain.handle("save-file", (_event, filePath, content) => {
        fs.writeFileSync(filePath, Buffer.from(content));
        return true;
    });

    ipcMain.handle("update-folder", (_event, folder) => {
        let files = fs.readdirSync(path.resolve(folder));
        files = files.filter(
            (f) => !fs.lstatSync(path.resolve(folder, f)).isDirectory()
        );
        return { folder, files };
    });

    ipcMain.handle("remove-file", (_event, filePath) => {
        fs.unlinkSync(filePath);
        return true;
    });

    ipcMain.handle("rename-file", (_event, oldPath, newPath) => {
        fs.renameSync(oldPath, newPath);
        return true;
    });

    ipcMain.handle("create-folder", (_event, folderPath) => {
        try {
            fs.mkdirSync(folderPath, { recursive: true });
            return true;
        } catch (e) {
            console.log("mkdir error", e);
            return false;
        }
    });

    ipcMain.handle("remove-folder", (_event, folderPath) => {
        fs.rmdirSync(folderPath, { recursive: true, force: true });
        return true;
    });

    ipcMain.handle("file-exists", (_event, filePath) => {
        try {
            fs.accessSync(filePath, fs.constants.F_OK);
            return true;
        } catch {
            return false;
        }
    });

    ipcMain.handle("set-window-size", (_event, minWidth, minHeight) => {
        if (frankWindow) {
            frankWindow.setMinimumSize(minWidth, minHeight);
        }
    });

    ipcMain.handle("confirm-close", () => {
        app.exit();
    });

    ipcMain.handle("is-packaged", () => app.isPackaged);
    ipcMain.handle("get-app-path", () => app.getAppPath());

    ipcMain.handle("open-dialog", (_event, opt) => {
        const response = dialog.showMessageBoxSync(frankWindow, opt);
        return response !== opt.cancelId;
    });

    ipcMain.handle("launch-app", async (_event, urlScheme) => {
        return new Promise((resolve, reject) => {
            if (app.getApplicationNameForProtocol(urlScheme) === "") {
                return resolve(false); // App not installed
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

    ipcMain.handle("serial", (_event, command, ...args) => {
        return serial[command](...args);
    });

    frankWindow.on("close", (event) => {
        event.preventDefault();
        frankWindow.webContents.send("check-before-close");
    });

    ipcMain.on("remember-port", (_event, port) => {
        const configPath = path.join(
            app.getPath("userData"),
            "cublock-config.json"
        );
        fs.writeFileSync(
            configPath,
            JSON.stringify({ lastPort: port }, null, 2)
        );
    });

    //...............................................................................................
    ipcMain.handle("flash-firmware", async (_event, portArg) => {
        try {
            const { canceled, filePaths } = await dialog.showOpenDialog(
                frankWindow,
                {
                    title: "Select MicroPython Firmware (.bin)",
                    filters: [{ name: "Firmware", extensions: ["bin"] }],
                    properties: ["openFile"],
                }
            );

            if (canceled || !filePaths.length)
                return "⚠️ Firmware flashing cancelled.";

            const firmwarePath = filePaths[0];
            const port = portArg || "";

            if (!port) throw new Error("No serial port provided.");

            // Detect Python executable
            let python = "python";
            const bundledPython = path.join(
                process.resourcesPath,
                "python-win",
                "python.exe"
            );
            if (fs.existsSync(bundledPython)) {
                python = bundledPython;
            }

            const args = [
                "-m",
                "esptool",
                "--chip",
                "esp32",
                "--port",
                port,
                "--baud",
                "460800",
                "write_flash",
                "-z",
                "0x1000",
                firmwarePath,
            ];

            return await new Promise((resolve, reject) => {
                const proc = spawn(python, args, { shell: true });

                let output = "";
                proc.stdout.on("data", (data) => (output += data.toString()));
                proc.stderr.on("data", (data) => (output += data.toString()));

                proc.on("close", (code) => {
                    if (code === 0) {
                        resolve("✅ Firmware flashed successfully!");
                    } else {
                        reject(new Error(`Flashing failed:\n${output}`));
                    }
                });
            });
        } catch (err) {
            console.error("Flash error:", err);
            throw err;
        }
    });
};

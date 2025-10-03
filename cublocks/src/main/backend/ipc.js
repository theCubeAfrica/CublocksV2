// Ensures that even if the RUN button is clicked multiple times
// there's a 100ms delay between each execution to prevent double runs
// and entering an unstable state
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const { shell } = require("electron");
const Board = require("micropython.js");
const { SerialPort } = require("serialport");

const board = new Board();
//...................
//....................
module.exports = function registerIPCHandlers(
    splashWindow,
    roboticsWindow,
    ipcMain,
    app,
    dialog
) {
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

    //..............................serial............................................
    //.........................error check............................................
    function ensurePort(port) {
        if (!port) throw new Error("You must specify a port.");
    }

    // Ensures that even if the RUN button is clicked multiple times
    // there's a 100ms delay between each execution to prevent double runs
    // and entering an unstable state because of getPrompt() calls
    let preventDoubleRun = false;
    function timedReset() {
        preventDoubleRun = true;
        setTimeout(() => {
            preventDoubleRun = false;
        }, 500);
    }

    //...........................error check..........................................
    ipcMain.handle("serial_loadPorts", async (_event) => {
        const ports = await board.list_ports();
        const filteredports = ports.filter((p) => p.vendorId && p.productId);
        console.log("available filteredports", filteredports);
        return ports;
    });
    ipcMain.handle("serial_stop", async (_event) => {
        const ports = await board.stop();
        console.log("stop the running code");
        return "stop the running code";
    });
    ipcMain.handle("serial_reset", async (_event) => {
        const ports = await board.reset();
        console.log("soft reset the board");
        return "soft reset the board";
    });
    ipcMain.handle("serial_connect", async (_event, lastPort) => {
        ensurePort(lastPort);
        await board.open(lastPort);
    });
    ipcMain.handle("serial_disconnect", async (_event, lastPort) => {
        ensurePort(lastPort);
        await board.close();
    });

    ipcMain.handle("serial_run", async (_event, lastPort, code) => {
        if (preventDoubleRun) return;
        await board.close();
        await board.open(lastPort);
        await board.enter_raw_repl();
        console.log("exec raw:");
        console.log(code);
        const output = await board.exec_raw(code, (e) => {
            console.log(e);
        });
        console.log("output:");
        console.log(output);
        await board.exit_raw_repl();
        await board.close();
        timedReset();
    });

    ipcMain.handle("serial_listFiles", async (_event, lastPort, folder) => {
        await board.open(lastPort);
        await board.exit_raw_repl();
        const mpyFiles = await board.fs_ils(folder);
        console.log(`files at ${folder}`);
        console.log(mpyFiles);
        await board.close();
        return mpyFiles;
    });

    ipcMain.handle(
        "serial_saveFileContent",
        async (_event, lastPort, code, filename) => {
            await board.open(lastPort);
            await board.exit_raw_repl();
            console.log("saving content to file");
            await board.fs_save(code, filename, (e) => {
                console.log(e);
            });
            console.log("done");
            await board.close();
        }
    );

    ipcMain.handle("serial_removeFile", async (_event, lastPort, filename) => {
        await board.open(lastPort);
        await board.exit_raw_repl();
        console.log("removing file from board");
        await board.fs_rm(filename);
        console.log("done");

        await board.close();
    });

    ipcMain.handle("add-module", async (_event, lastPort, moduleName) => {
        const { canceled, filePaths } = await dialog.showOpenDialog({
            title: "Select MicroPython module (.py)",
            filters: [{ name: "Module", extensions: ["py"] }],
            properties: ["openFile"],
        });

        if (canceled || !filePaths.length) return null;
        try {
            await board.open(lastPort);
            await board.exit_raw_repl();
            console.log("sending file to board");
            await board.fs_put(filePaths[0], moduleName, console.log);
            console.log("done");
            await board.close();
            return "done successiful";
        } catch (err) {
            console.log(err);
            return err;
        }
    });

    //.................................................................................
    ipcMain.handle("set-window-size", (_event, minWidth, minHeight) => {
        if (splashWindow) {
            splashWindow.setMinimumSize(minWidth, minHeight);
        }
        if (roboticsWindow) {
            roboticsWindow.setMinimumSize(minWidth, minHeight);
        }
    });

    ipcMain.handle("confirm-close", () => {
        app.exit();
    });

    ipcMain.handle("is-packaged", () => app.isPackaged);
    ipcMain.handle("get-app-path", () => app.getAppPath());

    ipcMain.handle("open-dialog", (_event, opt) => {
        const response = dialog.showMessageBoxSync(splashWindow, opt);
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

    //...............................................................................................
    splashWindow.on("close", (event) => {
        event.preventDefault();
        splashWindow.webContents.send("check-before-close");
    });
    roboticsWindow.on("close", (event) => {
        event.preventDefault();
        roboticsWindow.webContents.send("check-before-close");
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

    //............................................flashing firmware...................................................
};

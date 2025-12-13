const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const { shell } = require("electron");
const { SerialPort } = require("serialport");
const MicroPythonBoard = require("./micropython.js");
const { ipcLog, serialLog } = require("../../common/logger");
const { trackEvent } = require("../../common/telemetry");
const config = require("../../../config/default");
const { validate } = require("./ipcValidation");

const board = new MicroPythonBoard();
let serialQueue = Promise.resolve();
let isOperationRunning = false;
let lastOperation = null;

const OPERATION_TIMEOUT = config.serial.operationTimeout;
const CONNECT_TIMEOUT = config.serial.connectTimeout;

module.exports = function registerIPCHandlers(
    cublocksWin,
    ipcMain,
    app,
    dialog
) {
    // Reset REPL to normal prompt
    async function resetRepl() {
        try {
            await board.stop();
            await new Promise((resolve) => setTimeout(resolve, config.serial.replResetDelay));
            await board.get_prompt();
        } catch (err) {
            serialLog.error("REPL reset failed:", err.message);
        }
    }
    // Setup serial data listener
    function setupSerialListener() {
        if (board.serial && board.serial.isOpen) {
            board.serial.on("data", (data) => {
                const str = data.toString();
                serialLog.debug("Serial data:", str);
                cublocksWin.webContents.send("serial_data", { data: str });
                if (str.includes("MPY: soft reboot")) {
                    serialLog.info("Soft reboot detected, resetting REPL");
                    resetRepl().catch((err) =>
                        serialLog.error(
                            "REPL reset after reboot failed:",
                            err.message
                        )
                    );
                }
            });
        }
    }
    // Non-serial IPC handlers (unchanged)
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
            ipcLog.error("mkdir error", e);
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

    // Serial IPC handlers
    function ensurePort(port) {
        if (!port) throw new Error("You must specify a port.");
    }

    async function cancelOperation() {
        if (!isOperationRunning) return;
        try {
            await board.stop();
            await new Promise((resolve) => setTimeout(resolve, config.serial.replResetDelay));
            await resetRepl();
            ipcLog.info("Previous operation canceled");
        } catch (err) {
            ipcLog.error("Error canceling operation:", err.message);
        }
    }

    ipcMain.handle("serial_loadPorts", async () => {
        try {
            const ports = await board.list_ports();
            // Filter for valid serial ports - more permissive for Debian/Ubuntu systems
            // Include ports with vendor/product IDs OR common Linux/Mac/Windows serial paths
            const filteredPorts = ports.filter((p) => {
                // Has vendor/product IDs (preferred)
                if (p.vendorId || p.productId) return true;
                
                // Linux: /dev/ttyUSB*, /dev/ttyACM*, /dev/ttyS*
                if (p.path && (p.path.startsWith('/dev/ttyUSB') || 
                               p.path.startsWith('/dev/ttyACM') ||
                               p.path.startsWith('/dev/ttyS'))) return true;
                
                // macOS: /dev/cu.*, /dev/tty.*
                if (p.path && (p.path.startsWith('/dev/cu.') || 
                               p.path.startsWith('/dev/tty.'))) return true;
                
                // Windows: COM ports
                if (p.path && p.path.match(/^COM\d+$/)) return true;
                
                return false;
            });
            serialLog.info("Available ports:", ports.length);
            serialLog.info("Filtered ports:", filteredPorts);
            return filteredPorts;  // Return filtered ports, not all ports
        } catch (err) {
            serialLog.error("Load ports failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_connect", async (_event, port) => {
        // Validate input
        const { valid, data, error } = validate('serial_connect', { port });
        if (!valid) {
            return { success: false, error };
        }
        
        ensurePort(data.port);
        if (isOperationRunning) {
            await cancelOperation();
            await serialQueue;
        }
        try {
            if (board.serial && board.serial.isOpen) {
                await board.close();
            }
            await Promise.race([
                board.open(data.port),
                new Promise((_, reject) =>
                    setTimeout(
                        () => reject(new Error("Connect timed out")),
                        CONNECT_TIMEOUT
                    )
                ),
            ]);
            await resetRepl();
            setupSerialListener(); // XTERM: Start serial data listener for terminal
            serialLog.info(`Connected to ${data.port}`);
            
            // Track successful connection for analytics
            trackEvent('device_connected', {
                port_type: data.port.startsWith('COM') ? 'windows' : 'unix',
            });
            
            return { success: true };
        } catch (err) {
            serialLog.error("Connection failed:", err.message);
            
            // Track connection failure
            trackEvent('device_connection_failed', {
                error: err.message.substring(0, 100), // Limit error length
            });
            
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_disconnect", async (_event) => {
        if (isOperationRunning) {
            await cancelOperation();
            await serialQueue;
        }
        try {
            if (board.serial && board.serial.isOpen) {
                board.serial.removeAllListeners("data"); // XTERM: Remove serial data listener
                await Promise.race([
                    board.close(),
                    new Promise((_, reject) =>
                        setTimeout(
                            () => reject(new Error("Disconnect timed out")),
                            CONNECT_TIMEOUT
                        )
                    ),
                ]);
            }
            serialLog.info("Disconnected from board");
            return { success: true };
        } catch (err) {
            serialLog.error("Disconnect failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_isConnected", async () => {
        try {
            const isConnected = board.serial && board.serial.isOpen;
            return { success: true, isConnected };
        } catch (err) {
            serialLog.error("Is connected check failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_isOperationRunning", async () => {
        return { success: true, isOperationRunning };
    });

    ipcMain.handle("serial_run", async (_event, port, code) => {
        // Validate input
        const { valid, data, error } = validate('serial_run', { port, code });
        if (!valid) {
            return { success: false, error };
        }
        
        try {
            const executeRun = async () => {
                try {
                    serialLog.info(`Starting run operation on ${data.port}`);
                    isOperationRunning = true;
                    lastOperation = "run";
                    if (!(board.serial && board.serial.isOpen)) {
                        await board.open(data.port);
                    }
                    await resetRepl();
                    await board.enter_raw_repl();
                    serialLog.debug("Executing raw:", data.code.substring(0, 100) + '...');
                    const output = await Promise.race([
                        board.exec_raw(data.code, (e) => serialLog.debug(e)),
                        new Promise((_, reject) =>
                            setTimeout(
                                () => reject(new Error("Run timed out")),
                                OPERATION_TIMEOUT
                            )
                        ),
                    ]);
                    serialLog.debug("Output:", output);
                    await board.exit_raw_repl();
                    
                    // Track successful code execution
                    trackEvent('code_executed', {
                        code_length: data.code.length,
                        has_output: output && output.length > 0,
                    });
                    
                    return { success: true, output };
                } catch (err) {
                    serialLog.error("Run error:", err.message);
                    
                    // Track execution error
                    trackEvent('code_execution_failed', {
                        error_type: err.message.includes('timeout') ? 'timeout' : 'runtime',
                        code_length: data.code.length,
                    });
                    
                    await board
                        .exit_raw_repl()
                        .catch((e) =>
                            serialLog.error("Exit REPL failed:", e.message)
                        );
                    throw new Error(`Run failed: ${err.message}`);
                } finally {
                    isOperationRunning = false;
                    lastOperation = null;
                    serialQueue = Promise.resolve(); // Reset queue
                    serialLog.info("Run operation completed");
                }
            };

            if (isOperationRunning && lastOperation !== "run") {
                serialLog.info(`Canceling ${lastOperation} for run`);
                await cancelOperation();
                serialQueue = Promise.resolve(); // Reset queue on cancel
            } else if (isOperationRunning) {
                serialLog.info(`Queuing run after ${lastOperation}`);
            }

            serialQueue = serialQueue.then(executeRun, (err) => {
                serialLog.error("Queue error in run:", err.message);
                serialQueue = Promise.resolve(); // Reset queue on error
                throw err;
            });
            return await serialQueue;
        } catch (err) {
            serialLog.error("Run failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_stop", async () => {
        try {
            await board.stop();
            await new Promise((resolve) => setTimeout(resolve, config.serial.replResetDelay));
            await resetRepl();
            serialLog.info("Stopped the running code");
            return { success: true, message: "Stopped the running code" };
        } catch (err) {
            serialLog.error("Stop failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_reset", async () => {
        try {
            await board.reset();
            await new Promise((resolve) => setTimeout(resolve, 150));
            await resetRepl();
            ipcLog.info("Soft reset the board");
            return { success: true, message: "Soft reset the board" };
        } catch (err) {
            ipcLog.error("Reset failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_listFiles", async (_event, port, folder) => {
        // Validate input
        const { valid, data, error } = validate('serial_listFiles', { port, folder });
        if (!valid) {
            return { success: false, error };
        }
        
        try {
            const executeListFiles = async () => {
                try {
                    ipcLog.info(`Starting listFiles operation on ${data.port}`);
                    isOperationRunning = true;
                    lastOperation = "listFiles";
                    if (!(board.serial && board.serial.isOpen)) {
                        await board.open(data.port);
                    }
                    await resetRepl();
                    const files = await Promise.race([
                        board.fs_ils(data.folder),
                        new Promise((_, reject) =>
                            setTimeout(
                                () => reject(new Error("List files timed out")),
                                OPERATION_TIMEOUT
                            )
                        ),
                    ]);
                    ipcLog.info(`Files at ${data.folder}:`, files);
                    return { success: true, files };
                } catch (err) {
                    ipcLog.error("List files error:", err.message);
                    await board
                        .exit_raw_repl()
                        .catch((e) =>
                            ipcLog.error("Exit REPL failed:", e.message)
                        );
                    throw new Error(`List files failed: ${err.message}`);
                } finally {
                    isOperationRunning = false;
                    lastOperation = null;
                    serialQueue = Promise.resolve(); // Reset queue
                    ipcLog.info("List files operation completed");
                }
            };

            if (isOperationRunning && lastOperation !== "listFiles") {
                ipcLog.info(`Canceling ${lastOperation} for listFiles`);
                await cancelOperation();
                serialQueue = Promise.resolve(); // Reset queue on cancel
            } else if (isOperationRunning) {
                ipcLog.info(`Queuing listFiles after ${lastOperation}`);
            }

            serialQueue = serialQueue.then(executeListFiles, (err) => {
                ipcLog.error("Queue error in listFiles:", err.message);
                serialQueue = Promise.resolve(); // Reset queue on error
                throw err;
            });
            return await serialQueue;
        } catch (err) {
            ipcLog.error("List files failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle(
        "serial_saveFileContent",
        async (_event, port, code, filename) => {
            // Validate input
            const { valid, data, error } = validate('serial_saveFileContent', { port, code, filename });
            if (!valid) {
                return { success: false, error };
            }
            
            try {
                const executeSaveFile = async () => {
                    try {
                        ipcLog.info(`Starting saveFile operation on ${data.port}`);
                        isOperationRunning = true;
                        lastOperation = "saveFile";
                        if (!(board.serial && board.serial.isOpen)) {
                            await board.open(data.port);
                        }
                        await resetRepl();
                        ipcLog.info(`Saving content to ${data.filename}`);
                        await Promise.race([
                            board.fs_save(data.code, data.filename, (progress) => {
                                ipcLog.info(`Upload progress: ${progress}`);
                                cublocksWin.webContents.send(
                                    "serial_progress",
                                    { operation: "saveFile", progress }
                                );
                            }),
                            new Promise((_, reject) =>
                                setTimeout(
                                    () =>
                                        reject(
                                            new Error("Save file timed out")
                                        ),
                                    OPERATION_TIMEOUT
                                )
                            ),
                        ]);
                        ipcLog.info("Done saving");
                        return { success: true };
                    } catch (err) {
                        ipcLog.error("Save file error:", err.message);
                        await board
                            .exit_raw_repl()
                            .catch((e) =>
                                ipcLog.error("Exit REPL failed:", e.message)
                            );
                        throw new Error(`Save file failed: ${err.message}`);
                    } finally {
                        isOperationRunning = false;
                        lastOperation = null;
                        serialQueue = Promise.resolve(); // Reset queue
                        ipcLog.info("Save file operation completed");
                    }
                };

                if (isOperationRunning && lastOperation !== "saveFile") {
                    ipcLog.info(`Canceling ${lastOperation} for saveFile`);
                    await cancelOperation();
                    serialQueue = Promise.resolve(); // Reset queue on cancel
                } else if (isOperationRunning) {
                    ipcLog.info(`Queuing saveFile after ${lastOperation}`);
                }

                serialQueue = serialQueue.then(executeSaveFile, (err) => {
                    ipcLog.error("Queue error in saveFile:", err.message);
                    serialQueue = Promise.resolve(); // Reset queue on error
                    throw err;
                });
                return await serialQueue;
            } catch (err) {
                ipcLog.error("Save file failed:", err.message);
                return { success: false, error: err.message };
            }
        }
    );

    ipcMain.handle("serial_removeFile", async (_event, port, filename) => {
        // Validate input
        const { valid, data, error } = validate('serial_removeFile', { port, filename });
        if (!valid) {
            return { success: false, error };
        }
        
        try {
            const executeRemoveFile = async () => {
                try {
                    ipcLog.info(`Starting removeFile operation on ${data.port}`);
                    isOperationRunning = true;
                    lastOperation = "removeFile";
                    if (!(board.serial && board.serial.isOpen)) {
                        await board.open(data.port);
                    }
                    await resetRepl();
                    ipcLog.info(`Removing file ${data.filename}`);
                    await Promise.race([
                        board.fs_rm(data.filename),
                        new Promise((_, reject) =>
                            setTimeout(
                                () =>
                                    reject(new Error("Remove file timed out")),
                                OPERATION_TIMEOUT
                            )
                        ),
                    ]);
                    ipcLog.info("Done removing");
                    return { success: true };
                } catch (err) {
                    ipcLog.error("Remove file error:", err.message);
                    await board
                        .exit_raw_repl()
                        .catch((e) =>
                            ipcLog.error("Exit REPL failed:", e.message)
                        );
                    throw new Error(`Remove file failed: ${err.message}`);
                } finally {
                    isOperationRunning = false;
                    lastOperation = null;
                    serialQueue = Promise.resolve(); // Reset queue
                    ipcLog.info("Remove file operation completed");
                }
            };

            if (isOperationRunning && lastOperation !== "removeFile") {
                ipcLog.info(`Canceling ${lastOperation} for removeFile`);
                await cancelOperation();
                serialQueue = Promise.resolve(); // Reset queue on cancel
            } else if (isOperationRunning) {
                ipcLog.info(`Queuing removeFile after ${lastOperation}`);
            }

            serialQueue = serialQueue.then(executeRemoveFile, (err) => {
                ipcLog.error("Queue error in removeFile:", err.message);
                serialQueue = Promise.resolve(); // Reset queue on error
                throw err;
            });
            return await serialQueue;
        } catch (err) {
            ipcLog.error("Remove file failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_addModule", async (_event, port, moduleName) => {
        // Validate input
        const { valid, data, error } = validate('serial_addModule', { port, moduleName });
        if (!valid) {
            return { success: false, error };
        }
        
        try {
            const executeAddModule = async () => {
                try {
                    ipcLog.info(`Starting addModule operation on ${data.port}`);
                    isOperationRunning = true;
                    lastOperation = "addModule";
                    const { canceled, filePaths } = await dialog.showOpenDialog(
                        {
                            title: "Select MicroPython module (.py)",
                            filters: [{ name: "Module", extensions: ["py"] }],
                            properties: ["openFile"],
                        }
                    );
                    if (canceled || !filePaths.length) {
                        return { success: false, error: "Cancelled by user" };
                    }
                    if (!(board.serial && board.serial.isOpen)) {
                        await board.open(data.port);
                    }
                    await resetRepl();
                    ipcLog.info(
                        `Sending file ${filePaths[0]} to ${data.moduleName}`
                    );
                    await Promise.race([
                        board.fs_put(filePaths[0], data.moduleName, (progress) => {
                            ipcLog.info(`Upload progress: ${progress}`);
                            cublocksWin.webContents.send("serial_progress", {
                                operation: "addModule",
                                progress,
                            });
                        }),
                        new Promise((_, reject) =>
                            setTimeout(
                                () => reject(new Error("Add module timed out")),
                                OPERATION_TIMEOUT
                            )
                        ),
                    ]);
                    ipcLog.info("Done adding module");
                    return {
                        success: true,
                        message: "Module added successfully",
                    };
                } catch (err) {
                    ipcLog.error("Add module error:", err.message);
                    await board
                        .exit_raw_repl()
                        .catch((e) =>
                            ipcLog.error("Exit REPL failed:", e.message)
                        );
                    throw new Error(`Add module failed: ${err.message}`);
                } finally {
                    isOperationRunning = false;
                    lastOperation = null;
                    serialQueue = Promise.resolve(); // Reset queue
                    ipcLog.info("Add module operation completed");
                }
            };

            if (isOperationRunning && lastOperation !== "addModule") {
                ipcLog.info(`Canceling ${lastOperation} for addModule`);
                await cancelOperation();
                serialQueue = Promise.resolve(); // Reset queue on cancel
            } else if (isOperationRunning) {
                ipcLog.info(`Queuing addModule after ${lastOperation}`);
            }

            serialQueue = serialQueue.then(executeAddModule, (err) => {
                ipcLog.error("Queue error in addModule:", err.message);
                serialQueue = Promise.resolve(); // Reset queue on error
                throw err;
            });
            return await serialQueue;
        } catch (err) {
            ipcLog.error("Add module failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    // Handle user input from terminal
    ipcMain.on("serial_input", (_event, data) => {
        if (board.serial && board.serial.isOpen) {
            board.serial.write(Buffer.from(data));
        } else {
            ipcLog.warn("Serial input received but not connected");
            cublocksWin.webContents.send("serial_data", {
                data: "\r\nNot connected to any port.\r\n",
            });
        }
    });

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
    });*/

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

    app.on("window-all-closed", async () => {
        if (isOperationRunning) {
            await cancelOperation();
            await serialQueue;
        }
        try {
            if (board.serial && board.serial.isOpen) {
                await board.close();
            }
        } catch (err) {
            ipcLog.error("Failed to close board on exit:", err.message);
        }
        if (process.platform !== "darwin") app.quit();
    });

    // ========================================
    // TELEMETRY EVENT TRACKING
    // ========================================
    // Receive events from renderer process and forward to analytics
    
    ipcMain.on("track-event", (_event, { eventName, properties }) => {
        trackEvent(eventName, properties);
    });

    // ========================================
    // SENTRY ERROR TESTING HANDLERS
    // ========================================
    // These handlers are for testing Sentry crash reporting integration
    
    ipcMain.handle("test-sentry-js-error", async () => {
        ipcLog.warn("[SENTRY TEST] Triggering intentional JavaScript error in main process");
        
        // This will throw an error that Sentry should capture
        setTimeout(() => {
            // Call undefined function to generate error
            thisWillCauseAnError();
        }, 100);
        
        return { success: true, message: "Main process JS error triggered" };
    });

    ipcMain.handle("test-sentry-native-crash", async () => {
        ipcLog.error("[SENTRY TEST] TRIGGERING NATIVE CRASH IN MAIN PROCESS - APP WILL CRASH!");
        
        // Give time for the IPC response before crashing
        setTimeout(() => {
            process.crash();
        }, 500);
        
        return { success: true, message: "Native crash will occur in 500ms" };
    });

    // ==========================================
    // TELEMETRY & ANALYTICS (OFFLINE-FIRST)
    // ==========================================
    
    const { exportEventsForInvestors, syncLocalEvents, getStoragePath } = require("../../common/telemetry");

    // Export analytics data for manual delivery (USB/email)
    ipcMain.handle("export-analytics", async () => {
        try {
            ipcLog.info("Exporting analytics data for investor report...");
            const result = exportEventsForInvestors();
            
            if (!result) {
                return { success: false, error: "No events to export" };
            }

            // Open folder in file explorer
            shell.showItemInFolder(result.csv);

            return {
                success: true,
                csvPath: result.csv,
                summaryPath: result.summary,
                message: `Exported analytics data. You can now copy these files to USB or email them.`
            };
        } catch (error) {
            ipcLog.error("Failed to export analytics:", error);
            return { success: false, error: error.message };
        }
    });

    // Manual sync to PostHog (when internet available)
    ipcMain.handle("sync-analytics", async () => {
        try {
            ipcLog.info("Manually syncing analytics to PostHog...");
            await syncLocalEvents();
            return { success: true, message: "Analytics synced successfully" };
        } catch (error) {
            ipcLog.error("Failed to sync analytics:", error);
            return { success: false, error: error.message };
        }
    });

    // Get analytics storage location
    ipcMain.handle("get-analytics-path", async () => {
        try {
            const storagePath = getStoragePath();
            return { success: true, path: storagePath };
        } catch (error) {
            return { success: false, error: error.message };
        }
    });
};

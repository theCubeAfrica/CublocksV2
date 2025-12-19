const fs = require("fs");
const path = require("path");
const { shell } = require("electron");
const { SerialPort } = require("serialport");
const MicroPythonBoard = require("./micropython.js");
const { ipcLog } = require("../../common/logger");
const { trackEvent } = require("../../common/telemetry");

const board = new MicroPythonBoard();
let serialQueue = Promise.resolve();
let isOperationRunning = false;
let lastOperation = null;

const OPERATION_TIMEOUT = 20000; // 20s timeout for operations
const CONNECT_TIMEOUT = 5000; // 5s timeout for connect/close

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
            await new Promise((resolve) => setTimeout(resolve, 150));
            await board.get_prompt();
        } catch (err) {
            console.error("REPL reset failed:", err.message);
        }
    }
    // Setup serial data listener
    function setupSerialListener() {
        if (board.serial && board.serial.isOpen) {
            board.serial.on("data", (data) => {
                const str = data.toString();
                console.log("Serial data:", str);
                cublocksWin.webContents.send("serial_data", { data: str });
                if (str.includes("MPY: soft reboot")) {
                    console.log("Soft reboot detected, resetting REPL");
                    resetRepl().catch((err) =>
                        console.error(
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

    // Serial IPC handlers
    function ensurePort(port) {
        if (!port) throw new Error("You must specify a port.");
    }

    async function cancelOperation() {
        if (!isOperationRunning) return;
        try {
            await board.stop();
            await new Promise((resolve) => setTimeout(resolve, 150));
            await resetRepl();
            console.log("Previous operation canceled");
        } catch (err) {
            console.error("Error canceling operation:", err.message);
        }
    }

    ipcMain.handle("serial_loadPorts", async () => {
        try {
            const ports = await board.list_ports();
            const filteredPorts = ports.filter(
                (p) => p.vendorId && p.productId
            );
            console.log("Available filtered ports:", filteredPorts);
            return ports;
        } catch (err) {
            console.error("Load ports failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_connect", async (_event, port) => {
        ensurePort(port);
        if (isOperationRunning) {
            await cancelOperation();
            await serialQueue;
        }
        try {
            if (board.serial && board.serial.isOpen) {
                await board.close();
            }
            await Promise.race([
                board.open(port),
                new Promise((_, reject) =>
                    setTimeout(
                        () => reject(new Error("Connect timed out")),
                        CONNECT_TIMEOUT
                    )
                ),
            ]);
            await resetRepl();
            setupSerialListener(); // XTERM: Start serial data listener for terminal
            console.log(`Connected to ${port}`);
            return { success: true };
        } catch (err) {
            console.error("Connection failed:", err.message);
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
            console.log("Disconnected from board");
            return { success: true };
        } catch (err) {
            console.error("Disconnect failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_isConnected", async () => {
        try {
            const isConnected = board.serial && board.serial.isOpen;
            return { success: true, isConnected };
        } catch (err) {
            console.error("Is connected check failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_isOperationRunning", async () => {
        return { success: true, isOperationRunning };
    });

    ipcMain.handle("serial_run", async (_event, port, code) => {
        try {
            const executeRun = async () => {
                try {
                    console.log(`Starting run operation on ${port}`);
                    isOperationRunning = true;
                    lastOperation = "run";
                    if (!(board.serial && board.serial.isOpen)) {
                        await board.open(port);
                    }
                    await resetRepl();
                    await board.enter_raw_repl();
                    console.log("Executing raw:", code);
                    const output = await Promise.race([
                        board.exec_raw(code, (e) => console.log(e)),
                        new Promise((_, reject) =>
                            setTimeout(
                                () => reject(new Error("Run timed out")),
                                OPERATION_TIMEOUT
                            )
                        ),
                    ]);
                    console.log("Output:", output);
                    await board.exit_raw_repl();
                    return { success: true, output };
                } catch (err) {
                    console.error("Run error:", err.message);
                    await board
                        .exit_raw_repl()
                        .catch((e) =>
                            console.error("Exit REPL failed:", e.message)
                        );
                    throw new Error(`Run failed: ${err.message}`);
                } finally {
                    isOperationRunning = false;
                    lastOperation = null;
                    serialQueue = Promise.resolve(); // Reset queue
                    console.log("Run operation completed");
                }
            };

            if (isOperationRunning && lastOperation !== "run") {
                console.log(`Canceling ${lastOperation} for run`);
                await cancelOperation();
                serialQueue = Promise.resolve(); // Reset queue on cancel
            } else if (isOperationRunning) {
                console.log(`Queuing run after ${lastOperation}`);
            }

            serialQueue = serialQueue.then(executeRun, (err) => {
                console.error("Queue error in run:", err.message);
                serialQueue = Promise.resolve(); // Reset queue on error
                throw err;
            });
            return await serialQueue;
        } catch (err) {
            console.error("Run failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_stop", async () => {
        try {
            await board.stop();
            await new Promise((resolve) => setTimeout(resolve, 150));
            await resetRepl();
            console.log("Stopped the running code");
            return { success: true, message: "Stopped the running code" };
        } catch (err) {
            console.error("Stop failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_reset", async () => {
        try {
            await board.reset();
            await new Promise((resolve) => setTimeout(resolve, 150));
            await resetRepl();
            console.log("Soft reset the board");
            return { success: true, message: "Soft reset the board" };
        } catch (err) {
            console.error("Reset failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_listFiles", async (_event, port, folder) => {
        try {
            const executeListFiles = async () => {
                try {
                    console.log(`Starting listFiles operation on ${port}`);
                    isOperationRunning = true;
                    lastOperation = "listFiles";
                    if (!(board.serial && board.serial.isOpen)) {
                        await board.open(port);
                    }
                    await resetRepl();
                    const files = await Promise.race([
                        board.fs_ils(folder),
                        new Promise((_, reject) =>
                            setTimeout(
                                () => reject(new Error("List files timed out")),
                                OPERATION_TIMEOUT
                            )
                        ),
                    ]);
                    console.log(`Files at ${folder}:`, files);
                    return { success: true, files };
                } catch (err) {
                    console.error("List files error:", err.message);
                    await board
                        .exit_raw_repl()
                        .catch((e) =>
                            console.error("Exit REPL failed:", e.message)
                        );
                    throw new Error(`List files failed: ${err.message}`);
                } finally {
                    isOperationRunning = false;
                    lastOperation = null;
                    serialQueue = Promise.resolve(); // Reset queue
                    console.log("List files operation completed");
                }
            };

            if (isOperationRunning && lastOperation !== "listFiles") {
                console.log(`Canceling ${lastOperation} for listFiles`);
                await cancelOperation();
                serialQueue = Promise.resolve(); // Reset queue on cancel
            } else if (isOperationRunning) {
                console.log(`Queuing listFiles after ${lastOperation}`);
            }

            serialQueue = serialQueue.then(executeListFiles, (err) => {
                console.error("Queue error in listFiles:", err.message);
                serialQueue = Promise.resolve(); // Reset queue on error
                throw err;
            });
            return await serialQueue;
        } catch (err) {
            console.error("List files failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle(
        "serial_saveFileContent",
        async (_event, port, code, filename) => {
            try {
                const executeSaveFile = async () => {
                    try {
                        console.log(`Starting saveFile operation on ${port}`);
                        isOperationRunning = true;
                        lastOperation = "saveFile";
                        if (!(board.serial && board.serial.isOpen)) {
                            await board.open(port);
                        }
                        await resetRepl();
                        console.log(`Saving content to ${filename}`);
                        await Promise.race([
                            board.fs_save(code, filename, (progress) => {
                                console.log(`Upload progress: ${progress}`);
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
                        console.log("Done saving");
                        return { success: true };
                    } catch (err) {
                        console.error("Save file error:", err.message);
                        await board
                            .exit_raw_repl()
                            .catch((e) =>
                                console.error("Exit REPL failed:", e.message)
                            );
                        throw new Error(`Save file failed: ${err.message}`);
                    } finally {
                        isOperationRunning = false;
                        lastOperation = null;
                        serialQueue = Promise.resolve(); // Reset queue
                        console.log("Save file operation completed");
                    }
                };

                if (isOperationRunning && lastOperation !== "saveFile") {
                    console.log(`Canceling ${lastOperation} for saveFile`);
                    await cancelOperation();
                    serialQueue = Promise.resolve(); // Reset queue on cancel
                } else if (isOperationRunning) {
                    console.log(`Queuing saveFile after ${lastOperation}`);
                }

                serialQueue = serialQueue.then(executeSaveFile, (err) => {
                    console.error("Queue error in saveFile:", err.message);
                    serialQueue = Promise.resolve(); // Reset queue on error
                    throw err;
                });
                return await serialQueue;
            } catch (err) {
                console.error("Save file failed:", err.message);
                return { success: false, error: err.message };
            }
        }
    );

    ipcMain.handle("serial_removeFile", async (_event, port, filename) => {
        try {
            const executeRemoveFile = async () => {
                try {
                    console.log(`Starting removeFile operation on ${port}`);
                    isOperationRunning = true;
                    lastOperation = "removeFile";
                    if (!(board.serial && board.serial.isOpen)) {
                        await board.open(port);
                    }
                    await resetRepl();
                    console.log(`Removing file ${filename}`);
                    await Promise.race([
                        board.fs_rm(filename),
                        new Promise((_, reject) =>
                            setTimeout(
                                () =>
                                    reject(new Error("Remove file timed out")),
                                OPERATION_TIMEOUT
                            )
                        ),
                    ]);
                    console.log("Done removing");
                    // 🔽🔽🔽 NEW SECTION — check if main.py exists and run it
                    console.log("Checking if main.py exists...");
                    const mainExists = await board.fs_exists("main.py");

                    if (mainExists) {
                        console.log("main.py found — executing...");

                        await Promise.race([
                            board.execfile("main.py", (data) => {
                                cublocksWin.webContents.send("serial_output", {
                                    data,
                                });
                            }),
                            new Promise((_, reject) =>
                                setTimeout(
                                    () =>
                                        reject(
                                            new Error(
                                                "Execute main.py timed out"
                                            )
                                        ),
                                    OPERATION_TIMEOUT
                                )
                            ),
                        ]);

                        console.log("main.py execution finished ✅");
                    } else {
                        console.log("main.py not found — skipping execution");
                    }
                    // 🔼🔼🔼 END NEW SECTION

                    // // 🔽🔽🔽 NEW: Check if main.py exists, then reset to run it
                    // console.log("Checking if main.py exists...");
                    // const mainExists = await board.fs_exists("main.py");

                    // if (mainExists) {
                    //     console.log("main.py found — soft resetting to run it...");

                    //     await Promise.race([
                    //         board.reset(), // Ctrl+C + Ctrl+D -> boot.py then main.py
                    //         new Promise((_, reject) =>
                    //             setTimeout(
                    //                 () =>
                    //                     reject(
                    //                         new Error(
                    //                             "Reset (run main.py) timed out"
                    //                         )
                    //                     ),
                    //                 OPERATION_TIMEOUT
                    //             )
                    //         ),
                    //     ]);

                    //     console.log("Reset complete, main.py should now be running ✅");
                    // } else {
                    //     console.log("main.py not found — skipping reset/run");
                    // }
                    // // 🔼🔼🔼 END NEW SECTION
                    return { success: true };
                } catch (err) {
                    console.error("Remove file error:", err.message);
                    await board
                        .exit_raw_repl()
                        .catch((e) =>
                            console.error("Exit REPL failed:", e.message)
                        );
                    throw new Error(`Remove file failed: ${err.message}`);
                } finally {
                    isOperationRunning = false;
                    lastOperation = null;
                    serialQueue = Promise.resolve(); // Reset queue
                    console.log("Remove file operation completed");
                }
            };

            if (isOperationRunning && lastOperation !== "removeFile") {
                console.log(`Canceling ${lastOperation} for removeFile`);
                await cancelOperation();
                serialQueue = Promise.resolve(); // Reset queue on cancel
            } else if (isOperationRunning) {
                console.log(`Queuing removeFile after ${lastOperation}`);
            }

            serialQueue = serialQueue.then(executeRemoveFile, (err) => {
                console.error("Queue error in removeFile:", err.message);
                serialQueue = Promise.resolve(); // Reset queue on error
                throw err;
            });
            return await serialQueue;
        } catch (err) {
            console.error("Remove file failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("serial_addModule", async (_event, port, moduleName) => {
        try {
            const executeAddModule = async () => {
                try {
                    console.log(`Starting addModule operation on ${port}`);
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
                        await board.open(port);
                    }
                    await resetRepl();
                    console.log(
                        `Sending file ${filePaths[0]} to ${moduleName}`
                    );
                    await Promise.race([
                        board.fs_put(filePaths[0], moduleName, (progress) => {
                            console.log(`Upload progress: ${progress}`);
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
                    console.log("Done adding module");
                    return {
                        success: true,
                        message: "Module added successfully",
                    };
                } catch (err) {
                    console.error("Add module error:", err.message);
                    await board
                        .exit_raw_repl()
                        .catch((e) =>
                            console.error("Exit REPL failed:", e.message)
                        );
                    throw new Error(`Add module failed: ${err.message}`);
                } finally {
                    isOperationRunning = false;
                    lastOperation = null;
                    serialQueue = Promise.resolve(); // Reset queue
                    console.log("Add module operation completed");
                }
            };

            if (isOperationRunning && lastOperation !== "addModule") {
                console.log(`Canceling ${lastOperation} for addModule`);
                await cancelOperation();
                serialQueue = Promise.resolve(); // Reset queue on cancel
            } else if (isOperationRunning) {
                console.log(`Queuing addModule after ${lastOperation}`);
            }

            serialQueue = serialQueue.then(executeAddModule, (err) => {
                console.error("Queue error in addModule:", err.message);
                serialQueue = Promise.resolve(); // Reset queue on error
                throw err;
            });
            return await serialQueue;
        } catch (err) {
            console.error("Add module failed:", err.message);
            return { success: false, error: err.message };
        }
    });

    // Handle user input from terminal
    ipcMain.on("serial_input", (_event, data) => {
        if (board.serial && board.serial.isOpen) {
            board.serial.write(Buffer.from(data));
        } else {
            console.warn("Serial input received but not connected");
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
            console.error("Failed to close board on exit:", err.message);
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

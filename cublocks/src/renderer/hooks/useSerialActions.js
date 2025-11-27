import { useState, useCallback } from "react";
const { ipcRenderer } = window.require("electron");

const useSerialActions = (showToast, setConnected, setLastPortSafe) => {
    const useSerialAction = (action, _debounceTime = 1000) => {
        const [isProcessing, setIsProcessing] = useState(false);

        const debouncedAction = useCallback(
            async (...args) => {
                setIsProcessing(true);
                try {
                    const result = await ipcRenderer.invoke(
                        `serial_${action}`,
                        ...args
                    );
                    if (result.success) {
                        if (action === "run") {
                            showToast(
                                `Ran code: ${result.output || "Success"}`
                            );
                        } else if (action === "listFiles") {
                            showToast(
                                `Files on device:\n${result.files.join("\n")}`
                            );
                        } else if (action === "saveFileContent") {
                            showToast(`Uploaded ${args[2]}`);
                        } else if (action === "removeFile") {
                            showToast(`Deleted ${args[1]}`);
                        } else if (action === "addModule") {
                            showToast(result.message || "Module added");
                        } else if (action === "connect") {
                            const portPath = args[0];
                            showToast(`Connected to ${portPath}`);
                            setConnected(true);
                            setLastPortSafe(portPath);
                            ipcRenderer.send("remember-port", portPath);
                        } else if (action === "disconnect") {
                            showToast("Disconnected");
                            setConnected(false);
                        } else if (action === "stop") {
                            showToast(result.message);
                        } else if (action === "reset") {
                            showToast(result.message);
                        }
                    } else {
                        // Enhanced error messages for Linux serial port issues
                        if (
                            result.error?.includes("Access denied") ||
                            result.error?.includes("Permission denied") ||
                            result.error?.includes("EACCES")
                        ) {
                            showToast(
                                "❌ Permission Denied!\n\n" +
                                "Fix: Run these commands in terminal:\n" +
                                "1. sudo usermod -a -G dialout $USER\n" +
                                "2. Log out and log back in\n" +
                                "3. Restart the app"
                            );
                            setConnected(false);
                        } else if (
                            result.error?.includes("Port is busy") ||
                            result.error?.includes("EBUSY")
                        ) {
                            showToast(
                                "Port is busy. Try:\n" +
                                "1. Close other serial monitors\n" +
                                "2. Unplug/replug the board\n" +
                                "3. Restart the app"
                            );
                            setConnected(false);
                        } else if (result.error?.includes("timed out")) {
                            showToast(
                                "Operation timed out. Check the board connection and try again."
                            );
                        } else {
                            showToast(`Error: ${result.error || "Unknown error"}`);
                        }
                    }
                    return result;
                } catch (err) {
                    showToast(`Error: ${err.message || "Unknown error"}`);
                    return { success: false, error: err.message };
                } finally {
                    setIsProcessing(false);
                }
            },
            [action, showToast, setConnected, setLastPortSafe]
        );

        return { execute: debouncedAction, isProcessing };
    };

    return {
        connect: useSerialAction("connect"),
        disconnect: useSerialAction("disconnect", 500),
        run: useSerialAction("run"),
        stop: useSerialAction("stop", 500),
        reset: useSerialAction("reset", 500),
        listFiles: useSerialAction("listFiles"),
        saveFileContent: useSerialAction("saveFileContent"),
        removeFile: useSerialAction("removeFile"),
        addModule: useSerialAction("addModule"),
    };
};

export default useSerialActions;

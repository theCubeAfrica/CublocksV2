import React, { useState, useEffect, useCallback } from "react";
import useTextPrompt from "../hooks/useTextPrompt";
import useSelectPrompt from "../hooks/useSelectPrompt";
import FileDropdown from "./FileDropdown";
import SerialControls from "./SerialControls";
import TabNavigation from "./TabNavigation";
const { ipcRenderer } = window.require("electron");

const Controls = ({
    handleSave,
    handleLoadClick,
    fileInputRef,
    handleFileChange,
    isDirty,
    lastSavedFileName,
    code,
    showToast,
    isConnected: isConnectedProp,
    onConnectionChange,
    lastPort: lastPortProp,
    onLastPortChange,
    view,
    setView,
}) => {
    const [prompt, PromptModal] = useTextPrompt();
    const [selectPrompt, SelectPromptModal] = useSelectPrompt();
    const [internalConnected, setInternalConnected] = useState(
        !!isConnectedProp
    );
    const [internalLastPort, setInternalLastPort] = useState(
        lastPortProp ?? localStorage.getItem("lastPort") ?? ""
    );
    const [isOperationRunning, setIsOperationRunning] = useState(false);
    const [lastProgress, setLastProgress] = useState({});

    const isConnected =
        typeof isConnectedProp === "boolean"
            ? isConnectedProp
            : internalConnected;
    const lastPort =
        typeof lastPortProp === "string" ? lastPortProp : internalLastPort;

    useEffect(() => {
        if (typeof isConnectedProp === "boolean")
            setInternalConnected(isConnectedProp);
    }, [isConnectedProp]);
    useEffect(() => {
        if (typeof lastPortProp === "string") setInternalLastPort(lastPortProp);
    }, [lastPortProp]);

    const setConnected = (v) => {
        if (onConnectionChange) onConnectionChange(v);
        else setInternalConnected(v);
    };
    const setLastPortSafe = (p) => {
        if (onLastPortChange) onLastPortChange(p);
        else setInternalLastPort(p || "");
        if (p) localStorage.setItem("lastPort", p);
        else localStorage.removeItem("lastPort");
    };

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
                        showToast(`Error: ${result.error || "Unknown error"}`);
                        if (
                            result.error?.includes("Access denied") ||
                            result.error?.includes("Port is busy")
                        ) {
                            showToast(
                                "Port is busy. Try unplugging/replugging ESP32 or restarting the app."
                            );
                            setConnected(false);
                        } else if (result.error?.includes("timed out")) {
                            showToast(
                                "Operation timed out. Check the board connection and try again."
                            );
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
            [action, showToast]
        );
        return { execute: debouncedAction, isProcessing };
    };

    const { execute: connect, isProcessing: isConnecting } =
        useSerialAction("connect");
    const { execute: disconnect, isProcessing: isDisconnecting } =
        useSerialAction("disconnect", 500);
    const { execute: run, isProcessing: isRunning } = useSerialAction("run");
    const { execute: stop, isProcessing: isStopping } = useSerialAction(
        "stop",
        500
    );
    const { execute: reset, isProcessing: isResetting } = useSerialAction(
        "reset",
        500
    );
    const { execute: listFiles, isProcessing: isListingFiles } =
        useSerialAction("listFiles");
    const { execute: saveFileContent, isProcessing: isUploading } =
        useSerialAction("saveFileContent");
    const { execute: removeFile, isProcessing: isDeleting } =
        useSerialAction("removeFile");
    const { execute: addModule, isProcessing: isAddingModule } =
        useSerialAction("addModule");

    useEffect(() => {
        const handleProgress = (_event, { operation, progress }) => {
            if (lastProgress[operation] !== progress) {
                const operationName =
                    operation === "saveFile" ? "Uploading" : "Adding module";
                showToast(`${operationName}: ${progress}`);
                setLastProgress((prev) => ({ ...prev, [operation]: progress }));
            }
        };
        ipcRenderer.on("serial_progress", handleProgress);
        return () =>
            ipcRenderer.removeListener("serial_progress", handleProgress);
    }, [showToast, lastProgress]);

    useEffect(() => {
        const checkStatus = async () => {
            try {
                const connResult = await ipcRenderer.invoke(
                    "serial_isConnected"
                );
                if (connResult.success) setConnected(!!connResult.isConnected);
                else setConnected(false);
                const opResult = await ipcRenderer.invoke(
                    "serial_isOperationRunning"
                );
                if (opResult.success)
                    setIsOperationRunning(!!opResult.isOperationRunning);
            } catch (err) {
                setConnected(false);
                showToast(`Connection check error: ${err.message}`);
            }
        };
        checkStatus();
        const interval = setInterval(checkStatus, 2000);
        return () => clearInterval(interval);
    }, [showToast]);

    useEffect(() => {
        const tryReconnect = async () => {
            if (!lastPort || isConnected || isConnecting) return;
            try {
                const ports = await ipcRenderer.invoke("serial_loadPorts");
                if (!ports.some((p) => p.path === lastPort)) {
                    showToast(
                        `Last port ${lastPort} not found. Please select a new port.`
                    );
                    setLastPortSafe("");
                    return;
                }
                await connect(lastPort);
            } catch (err) {
                console.warn("Auto-reconnect failed:", err.message);
                showToast(
                    `Auto-reconnect to ${lastPort} failed: ${err.message}`
                );
                setLastPortSafe("");
            }
        };
        tryReconnect();
    }, [lastPort, connect, isConnected, isConnecting, showToast]);

    const handleConnectToggle = async () => {
        if (isConnected) {
            await disconnect();
            return;
        }
        const ports = await ipcRenderer.invoke("serial_loadPorts");
        if (!ports.length) {
            showToast("No serial ports found. Please connect the board.");
            return;
        }
        const selected = await selectPrompt({
            title: "Select a port to connect",
            options: ports.map((p) => p.path),
        });
        if (selected && ports.some((p) => p.path === selected)) {
            await connect(selected);
        } else {
            showToast("Port not found or cancelled.");
        }
    };

    const handleRun = async () => {
        if (!lastPort) return showToast("Please select a port.");
        await run(lastPort, code);
    };

    const handleStop = async () => {
        if (!lastPort) return showToast("Please select a port.");
        await stop();
    };

    const handleReset = async () => {
        if (!lastPort) return showToast("Please select a port.");
        await reset();
    };

    const handleUpload = async () => {
        if (!lastPort) return showToast("Please select a port.");
        try {
            const filename = await prompt({
                title: "Enter filename to upload",
                defaultValue: "main.py",
                placeholder: "main.py",
            });
            if (!filename) return showToast("Upload cancelled.");
            setLastProgress((prev) => ({ ...prev, saveFile: null }));
            await saveFileContent(lastPort, code, filename);
        } catch (e) {
            showToast(`Upload error: ${e.message || "Unknown error"}`);
        }
    };

    const handleChangeMode = useCallback(() => {
        ipcRenderer?.send("go-to", "splash");
    }, []);

    const selectStyle = {
        borderRadius: "12px",
        padding: "8px 12px",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        background: "rgba(255, 255, 255, 0.2)",
        backdropFilter: "blur(10px)",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        color: "#F0E6E6",
        fontSize: "14px",
        cursor: "pointer",
        transition: "all 0.3s ease",
        WebkitAppearance: "none",
        MozAppearance: "none",
        appearance: "none",
        outline: "white",
    };

    return (
        <>
            <div
                style={{
                    padding: 10,
                    backgroundColor: "#e53847",
                    display: "flex",
                    gap: 10,
                    flexWrap: "wrap",
                    alignItems: "center",
                    color: "#fff",
                }}
            >
                <button onClick={() => setView("settings")} style={selectStyle}>
                    Settings
                </button>
                <FileDropdown
                    handleSave={handleSave}
                    handleLoadClick={handleLoadClick}
                    lastSavedFileName={lastSavedFileName}
                    isDirty={isDirty}
                />
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                />
                <button
                    onClick={handleChangeMode}
                    style={{
                        marginLeft: "auto",
                        ...selectStyle,
                        justifyContent: "flex-end",
                        transition: "background-color 0.2s ease",
                    }}
                >
                    Change Mode
                </button>
            </div>
            <div
                style={{
                    padding: "2px",
                    backgroundColor: "#FFC0CB",
                    height: "fit-content",
                    display: "flex",
                }}
            >
                <TabNavigation view={view} setView={setView} />
                <SerialControls
                    isConnected={isConnected}
                    lastPort={lastPort}
                    isConnecting={isConnecting}
                    isDisconnecting={isDisconnecting}
                    isRunning={isRunning}
                    isUploading={isUploading}
                    isStopping={isStopping}
                    isResetting={isResetting}
                    isOperationRunning={isOperationRunning}
                    handleConnectToggle={handleConnectToggle}
                    handleRun={handleRun}
                    handleUpload={handleUpload}
                    handleStop={handleStop}
                    handleReset={handleReset}
                />
            </div>
            <PromptModal />
            <SelectPromptModal />
        </>
    );
};

export default Controls;

import React, { useState, useEffect, useCallback, useRef } from "react";
import useTextPrompt from "../hooks/useTextPrompt";
import useSelectPrompt from "../hooks/useSelectPrompt";
const { ipcRenderer } = window.require("electron");

/**
 * Controls now supports controlled props:
 *  - isConnected, onConnectionChange
 *  - lastPort, onLastPortChange
 * If not provided, it falls back to its own internal state (backwards compatible).
 */
const Controls = ({
    handleSave,
    handleLoadClick,
    fileInputRef,
    handleFileChange,
    isDirty,
    lastSavedFileName,
    code,
    showToast,

    // NEW controlled props (optional)
    isConnected: isConnectedProp,
    onConnectionChange,
    lastPort: lastPortProp,
    onLastPortChange,

    //Function to be edited when Tab buttons are clicked [on the Main TAB Header]
    view,
    setView,    

}) => {
    const [prompt, PromptModal] = useTextPrompt();
    const [selectPrompt, SelectPromptModal] = useSelectPrompt();
    const [isFileDropDownOpen, setIsFileDropDownOpen] = useState(false); // handle file dropdown visibility
    const fileDropdownRef = useRef(null);
    const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
    const advancedRef = useRef(null);
    const toggleAdvanced = () => setIsAdvancedOpen((prev) => !prev);

    // This Block Handles the File Dropdown
    const toggleFileDropDown = () =>{
        setIsFileDropDownOpen(prev => !prev)
    };

    const handleSaveAndCloseDropdown = () =>{
        handleSave();
        setIsFileDropDownOpen(false);
    };
    const handleLoadAndCloseDropdown = () =>{
        handleLoadClick();
        setIsFileDropDownOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (fileDropdownRef.current && !fileDropdownRef.current.contains(event.target)) {
                setIsFileDropDownOpen(false);
            }
        };
        if (isFileDropDownOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isFileDropDownOpen]);

    //end ...of File Dropdown block

    // Internal fallbacks when parent doesn't control them
    const [internalConnected, setInternalConnected] = useState(
        !!isConnectedProp
    );
    const [internalLastPort, setInternalLastPort] = useState(
        lastPortProp ?? localStorage.getItem("lastPort") ?? ""
    );

    // Derive “effective” values
    const isConnected =
        typeof isConnectedProp === "boolean"
            ? isConnectedProp
            : internalConnected;
    const lastPort =
        typeof lastPortProp === "string" ? lastPortProp : internalLastPort;

    // Sync internal mirrors if parent changes props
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

    const [isOperationRunning, setIsOperationRunning] = useState(false);
    const [lastProgress, setLastProgress] = useState({});

    // Debounced IPC actions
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
            [action, onConnectionChange, onLastPortChange, showToast]
        );

        return { execute: debouncedAction, isProcessing };
    };

    // Serial actions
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

    // Progress updates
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

    // Status polling (connection / operation)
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Auto-reconnect to last port (if controlled, uses prop value)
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

    const handleListFiles = async () => {
        if (!lastPort) return showToast("Please select a port.");
        await listFiles(lastPort, "/");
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

    const handleDelete = async () => {
        if (!lastPort) return showToast("Please select a port.");
        try {
            const filename = await prompt({
                title: "Enter filename to delete",
                placeholder: "e.g., main.py",
            });
            if (!filename) return showToast("Delete cancelled.");
            await removeFile(lastPort, filename);
        } catch (e) {
            showToast(`Delete error: ${e.message || "Unknown error"}`);
        }
    };

    const handleAddModule = async () => {
        if (!lastPort) return showToast("Please select a port.");
        try {
            const moduleName = await prompt({
                title: "Enter the destination filename",
                placeholder: "e.g., test.py",
            });
            if (!moduleName) return showToast("Add module cancelled.");
            setLastProgress((prev) => ({ ...prev, addModule: null }));
            await addModule(lastPort, moduleName);
        } catch (e) {
            showToast(`Add module error: ${e.message || "Unknown error"}`);
        }
    };

    const handleChangeMode = useCallback(() => {
        ipcRenderer?.send("go-to", "splash");
    }, []);
    const buttonStyle = {
      backgroundColor: "#1DAD4C",
      color: "white",
      padding: "10px 20px",
      border: "1px solid white",
      borderRadius: "10px",
      fontWeight: "bold",
      cursor: "pointer",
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
                    color: "#fff"                }}
            >
                <button
                    onClick={()=>setView("settings")}
                    style={{
                        padding: 10,
                        paddingLeft: 30,
                        paddingRight: 30,
                        margin: 5,
                        color: "white",
                        fontWeight: "bold",
                        backgroundColor: view === "settings" ? "#C328D7" : "#C328D7",
                        borderRadius: "15px 15px 15px 15px",
                        border: "1px solid white",

                    }}
                >Settings</button>
                <div
                    ref={fileDropdownRef}
                    style={{ position: "relative", display: "inline-block" }}
                >
                    <button
                        onClick={toggleFileDropDown}
                        style={{
                            padding: 10,
                            paddingLeft: 30,
                            paddingRight: 30,
                            margin: 5,
                            color: "white",
                            fontWeight: "bold",
                            backgroundColor: "#07749C",
                            borderRadius: "15px",
                            border: "1px solid white",
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                        }}
                    >
                        File
                        <span
                            style={{
                                display: "inline-block",
                                transform: isFileDropDownOpen ? "rotate(180deg)" : "rotate(0deg)",
                                transition: "transform 0.2s ease",
                            }}
                        >
                            ⏷
                        </span>
                    </button>
                        
                    {isFileDropDownOpen && (
                        <div
                            style={{
                                position: "absolute",
                                top: "100%",
                                left: 0,
                                boxShadow: "0px 4px 8px rgba(0,0,0,0.2)",
                                borderRadius: "10px",
                                zIndex: 1000,
                                minWidth: "150px",
                                overflow: "hidden"
                            }}
                        >
                            <button
                                onClick={handleSaveAndCloseDropdown}
                                disabled={!lastSavedFileName || !isDirty}
                                style={{
                                    width: "100%",
                                    padding: "10px",
                                    background: "none",
                                    border: "1px solid white",
                                    textAlign: "left",
                                    cursor: "pointer",
                                    fontWeight: "bold",
                                    color: "#333",
                                    backgroundColor: "#27F56C",
                                    whiteSpace: "nowrap"
                                }}
                            >
                                Save Project
                            </button>
                            <button
                                onClick={handleLoadAndCloseDropdown}
                                style={{
                                    width: "100%",
                                    padding: "10px",
                                    background: "none",
                                    border: "1px solid white",
                                    textAlign: "left",
                                    cursor: "pointer",
                                    fontWeight: "bold",
                                    color: "#333",
                                    backgroundColor: "#F5A142",
                                    whiteSpace: "nowrap"
                                }}
                            >
                                Load Project
                            </button>
                        </div>
                    )}
                </div>
                
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                />

                {/* Serial Controls */}
                <button
                  onClick={handleConnectToggle}
                  disabled={isConnecting || isDisconnecting}
                  style={{
                    backgroundColor: "#1DAD4C",
                    color: "white",
                    border: "1px solid white",
                    borderRadius: "10px",
                    padding: "10px 20px",
                    fontWeight: "bold",
                    cursor: isConnecting || isDisconnecting ? "not-allowed" : "pointer",
                    opacity: isConnecting || isDisconnecting ? 0.6 : 1,
                    transition: "background-color 0.2s ease, opacity 0.2s ease",
                  }}
                >
                  {isConnecting
                    ? "Connecting..."
                    : isDisconnecting
                    ? "Disconnecting..."
                    : isConnected
                    ? `Disconnect (${lastPort})`
                    : "Connect"}
                </button>

                <button
                onClick={handleChangeMode}
                  style={{
                    marginLeft: "auto",
                    backgroundColor: "transparent",
                    border: "1px solid #fff",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    cursor: "pointer",
                    justifyContent: "flex-end",
                    fontWeight: "bold",
                    color: "#333",
                    transition: "background-color 0.2s ease",
                  }}
                >
                  Change Mode
                </button>

                {/* 
                <span style={{ fontStyle: "italic" }}>
                    {isDirty
                        ? "Unsaved changes"
                        : lastSavedFileName
                        ? `Saved all changes: ${lastSavedFileName}`
                        : "No project saved"}
                </span> */}
            </div>            
            <div style={{ 
                display: "flex", 
                gap: 10,
                alignItems: "center", 
                flexWrap: "wrap", 
                justifyContent: "flex-end",
                backgroundColor: "#098FC8",
                padding: 10
                }}
            ><button
                onClick={handleRun}
                disabled={isRunning || !isConnected || isOperationRunning}
                style={{
                  ...buttonStyle,
                  opacity: isRunning || !isConnected || isOperationRunning ? 0.5 : 1,
                }}
              >
                {isRunning ? "Running..." : "▶ Run"}
              </button>
            
              <button
                onClick={handleUpload}
                disabled={isUploading || !isConnected || isOperationRunning}
                style={{
                  ...buttonStyle,
                  opacity: isUploading || !isConnected || isOperationRunning ? 0.5 : 1,
                }}
              >
                {isUploading ? "Uploading..." : "⬆ Upload"}
              </button>
            
              <button
                onClick={handleStop}
                disabled={isStopping || !isConnected}
                style={{
                  ...buttonStyle,
                  opacity: isStopping || !isConnected ? 0.5 : 1,
                }}
              >
                {isStopping ? "Stopping..." : "⏹ Stop"}
              </button>
            
              <button
                onClick={handleReset}
                disabled={isResetting || !isConnected || isOperationRunning}
                style={{
                  ...buttonStyle,
                  opacity:
                    isResetting || !isConnected || isOperationRunning ? 0.5 : 1,
                }}
              >
                {isResetting ? "Resetting..." : "♻ Reset"}
              </button>
            
              <div ref={advancedRef} style={{ position: "relative" }}>
                <button onClick={toggleAdvanced} style={buttonStyle}>
                  Advanced ⏷
                </button>
            
                {isAdvancedOpen && (
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: 0,
                      backgroundColor: "#fff",
                      borderRadius: "10px",
                      boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
                      overflow: "hidden",
                      zIndex: 1000,
                      minWidth: "160px",
                    }}
                  >
                    <button
                      onClick={handleListFiles}
                      disabled={isListingFiles || !isConnected || isOperationRunning}
                      style={{
                        width: "100%",
                        padding: "10px",
                        border: "1px solid #ccc",
                        backgroundColor: "#F4EC0B",
                        textAlign: "left",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                    >
                      {isListingFiles ? "Listing..." : "List Files"}
                    </button>
                    <button
                      onClick={handleDelete}
                      disabled={isDeleting || !isConnected || isOperationRunning}
                      style={{
                        width: "100%",
                        padding: "10px",
                        border: "1px solid #ccc",
                        backgroundColor: "#E80BF4",
                        textAlign: "left",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                    >
                      {isDeleting ? "Deleting..." : "Delete File"}
                    </button>
                    <button
                      onClick={handleAddModule}
                      disabled={isAddingModule || !isConnected || isOperationRunning}
                      style={{
                        width: "100%",
                        padding: "10px",
                        border: "1px solid #ccc ",
                        backgroundColor: "#0B8FF4",
                        textAlign: "left",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                    >
                      {isAddingModule ? "Adding..." : "Add Module"}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <PromptModal />
            <SelectPromptModal />
        </>
    );
};

export default Controls;

import React, { useState, useEffect, useCallback } from "react";
import useTextPrompt from "../hooks/useTextPrompt";
import useSelectPrompt from "../hooks/useSelectPrompt";
import { useSerialQueue } from "../hooks/SerialJobQueue";
const { ipcRenderer } = window.require("electron");

const { ESPLoader } = require("esptool-js");
const fs = require("fs");
const { serial } = require("web-serial-polyfill");

const path = window.require("path");
// Priority levels for the queue

const Controls = ({
    projectName,
    setProjectName,
    handleSave,
    handleSaveAs,
    handleLoadClick,
    fileInputRef,
    handleFileChange,
    isDirty,
    lastSavedFileName,
    code,
    showToast,
}) => {
    const [prompt, PromptModal] = useTextPrompt();
    const [selectPrompt, SelectPromptModal] = useSelectPrompt();
    const [isConnected, setIsConnected] = useState(false);
    const [lastPort, setLastPort] = useState(
        localStorage.getItem("lastPort") || ""
    );

    // Auto-reconnect to the last used port
    /*
    useEffect(() => {
        const tryReconnect = async () => {
            if (!lastPort) return;
            try {
                const result = await ipcRenderer.invoke(
                    "serial_connect",
                    lastPort
                );
                showToast(`Reconnected to ${lastPort}`);
                setIsConnected(true);
            } catch (err) {
                showToast(`Auto-reconnectig ${lastPort} failed`);
                console.warn("Auto-reconnect failed:", err.message);
            }
        };
        tryReconnect();
    }, [lastPort]);
*/
    const handleConnectToggle = async () => {
        if (isConnected) {
            try {
                await ipcRenderer.invoke("serial_disconnect", lastPort);
                showToast("Disconnected");
                setIsConnected(false);
            } catch (err) {
                showToast(`Error: ${err?.message || "Failed to disconnect"}`);
            }
        } else {
            try {
                const ports = await ipcRenderer.invoke("serial_loadPorts");
                if (!ports.length) {
                    showToast("No serial ports selected.");
                    return;
                } else {
                    const result = await ipcRenderer.invoke(
                        "serial_connect",
                        lastPort
                    );
                    showToast(result);
                    setIsConnected(true);
                }
            } catch (err) {
                showToast(`Connection failed: ${err.message}`);
            }
        }
    };

    const handleSearch = async () => {
        try {
            const ports = await ipcRenderer.invoke("serial_loadPorts");
            if (!ports.length) {
                showToast(
                    "No Port found, Please Connect the Board and try again"
                );
                setIsConnected(false);
                return;
            }

            const selected = await selectPrompt({
                title: "Select a port to connect",
                options: ports.map((p) => p.path),
            });

            if (!selected) return;

            if (ports.some((p) => p.path === selected)) {
                setIsConnected(true);
                setLastPort(selected);
                localStorage.setItem("lastPort", selected);
            } else {
                showToast("Port not found.");
                setIsConnected(false);
            }
        } catch (err) {
            showToast(`Error: ${err?.message || "Unknown error"}`);
        }
    };

    const handleRun = async () => {
        //await ipcRenderer.invoke('serial', 'getPrompt')
        const ports = await ipcRenderer.invoke("serial_loadPorts");
        if (!ports.length) {
            setIsConnected(false);
            showToast("Please Select Port");
            return;
        } else {
            await ipcRenderer.invoke("serial_run", lastPort, code);
        }
    };

    const handleStop = async () => {
        const ports = await ipcRenderer.invoke("serial_loadPorts");
        if (!ports.length) {
            setIsConnected(false);
            showToast("Please Select Port");
            return;
        } else {
            const status = await ipcRenderer.invoke("serial_stop");
            showToast(`status: ${status}`);
        }
    };

    const handleReset = async () => {
        const ports = await ipcRenderer.invoke("serial_loadPorts");
        if (!ports.length) {
            setIsConnected(false);
            showToast("Please Select Port");
            return;
        } else {
            const status = await ipcRenderer.invoke("serial_reset");
            showToast(`status: ${status}`);
        }
    };
    const handleChangeMode = useCallback(() => {
        // mode: "G" for Games & Animations, "P" for Robotics Playground
        const mode = "splash";
        if (ipcRenderer) {
            ipcRenderer.send("go-to", mode);
        } else {
            // Browser/dev fallback
            console.log("go-to", mode);
        }
    }, []);

    const handleListFiles = async () => {
        const ports = await ipcRenderer.invoke("serial_loadPorts");
        if (!ports.length) {
            setIsConnected(false);
            showToast("Please Select Port");
            return;
        } else {
            const folder = "/";
            const files = await ipcRenderer.invoke(
                "serial_listFiles",
                lastPort,
                folder
            );
            showToast(`Files on device:\n${files.join("\n")}`);
        }
    };

    const handleUpload = async () => {
        try {
            const ports = await ipcRenderer.invoke("serial_loadPorts");
            if (!ports.length) {
                setIsConnected(false);
                showToast("Please Select Port");
                return;
            } else {
                const filename = await prompt({
                    title: "Enter filename to upload",
                    defaultValue: "main.py",
                    placeholder: "main.py",
                });
                //await ipcRenderer.invoke('serial', 'getPrompt')

                await ipcRenderer.invoke(
                    "serial_saveFileContent",
                    lastPort,
                    code,
                    filename
                );
            }
        } catch (e) {
            showToast("Uploading Failed");
            showToast(`Uploading Error: ${e}`);
            // User cancelled
        }
    };

    const handleDelete = async () => {
        try {
            const ports = await ipcRenderer.invoke("serial_loadPorts");
            if (!ports.length) {
                setIsConnected(false);
                showToast("Please Select Port");
                return;
            } else {
                const filename = await prompt({
                    title: "Enter filename to delete",
                    placeholder: "e.g., main.py",
                });

                await ipcRenderer.invoke(
                    "serial_removeFile",
                    lastPort,
                    filename
                );
                showToast(`Deleted ${filename}`);
            }
        } catch {
            showToast("Deleting cancelled");
            // User cancelled
        }
    };

    //........................................................................................

    const addModule = async () => {
        try {
            const ports = await ipcRenderer.invoke("serial_loadPorts");
            if (!ports.length) {
                showToast("Please Connect the board");
                return;
            } else {
                // 1. Ask main to select module (using your existing dialog)
                const moduleName = await prompt({
                    title: "Enter the destination filename tobe",
                    placeholder: "e.g., test.py",
                });
                const status = await ipcRenderer.invoke(
                    "add-module",
                    lastPort,
                    moduleName
                );

                showToast(`Module added: ${status}`);
            }
        } catch (err) {
            showToast(`Module adding  error:: ${err}`);
        }
    };

    return (
        <>
            <div
                style={{
                    padding: 10,
                    backgroundColor: "#eee",
                    display: "flex",
                    gap: 10,
                    flexWrap: "wrap",
                }}
            >
                <label>📁 Project:</label>
                <input
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                />
                <button
                    onClick={handleSave}
                    disabled={!lastSavedFileName || !isDirty}
                >
                    💾 Save
                </button>
                <button onClick={handleSaveAs}>💾 Save As</button>
                <button onClick={handleLoadClick}>📂 Load</button>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                />

                {/* Serial and Device Controls */}
                <button
                    onClick={handleSearch}
                    style={{
                        backgroundColor: isConnected ? "#f8d7da" : "#d4edda",
                        color: isConnected ? "#155724" : "#721c24",
                        border: "1px solid",
                        borderColor: isConnected ? "#e6cec3ff" : "#f5c6cb",
                    }}
                >
                    {isConnected ? ` ${lastPort} port selected` : "Select Port"}
                </button>
                <label></label>
                {/* 
                <button
                    onClick={handleConnectToggle}
                    style={{
                        backgroundColor: isConnected ? "#f8d7da" : "#d4edda",
                        color: isConnected ? "#155724" : "#721c24",
                        border: "1px solid",
                        borderColor: isConnected ? "#e6cec3ff" : "#f5c6cb",
                    }}
                >
                    {isConnected ? `(Disconnect from ${lastPort})` : "Connect"}
                </button>

                */}

                <button onClick={handleRun}>▶ Run</button>
                <button onClick={handleUpload}>⬆ Upload</button>
                <button onClick={handleListFiles}>📁 List Files</button>
                <button onClick={handleDelete}>❌ Delete File</button>
                <button onClick={addModule}>add module</button>

                <button onClick={handleStop}>⏹ Stop</button>
                <button onClick={handleReset}>♻ Reset</button>
                <button onClick={handleChangeMode}> Change mode</button>

                <span style={{ fontStyle: "italic" }}>
                    {isDirty
                        ? "Unsaved changes"
                        : lastSavedFileName
                        ? `Saved all chages: ${lastSavedFileName}`
                        : "No project saved"}
                </span>
            </div>

            {/* Reusable Prompt Modals */}
            <PromptModal />
            <SelectPromptModal />
        </>
    );
};

export default Controls;

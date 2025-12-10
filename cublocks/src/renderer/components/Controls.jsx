import React, { useState, useEffect, useCallback } from "react";
import { getLogger } from "../../common/logger";

const controlsLog = getLogger('renderer:controls');
import { t, getCurrentLocale } from "../i18n/roboticsTranslations";
import useTextPrompt from "../hooks/useTextPrompt";
import useSelectPrompt from "../hooks/useSelectPrompt";
import useSerialActions from "../hooks/useSerialActions";
import useConnectionStatus from "../hooks/useConnectionStatus";
import FileDropdown from "./FileDropdown";
import SerialControls from "./SerialControls";
import TabNavigation from "./TabNavigation";
import Tutorials from "./buttons/Tutorial";
import Debug from "./buttons/Debug";
import About from "./buttons/About";
import Settings from "./buttons/Settings";

import cublocks from "../../assets/icon/cublocks.png"; // Adjust path based on file location
import loadingicon from "../../../public/icons8-loading-100.png"; // Adjust path based on file location
import wifiicon from "../../../public/icons8-wi-fi-off-96.png"; // Adjust path based on file location
import connecticon from "../../../public/icons8-connect-96.png"; // Adjust path based on file location
import disconnectedicon from "../../../public/icons8-disconnected-96.png"; // Adjust path based on file location
import { navigateToSplash, createNavigationHandler } from "../utils/navigation";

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
    const [locale, setLocale] = useState(getCurrentLocale());
    const [internalConnected, setInternalConnected] = useState(
        !!isConnectedProp
    );
    const [internalLastPort, setInternalLastPort] = useState(
        lastPortProp ?? localStorage.getItem("lastPort") ?? ""
    );
    const [isChangingMode, setIsChangingMode] = useState(false);

    useEffect(() => {
        const handleLocaleChange = (_event, localeCode) => {
            controlsLog.info('Controls: locale changed to', localeCode);
            setLocale(localeCode);
        };
        ipcRenderer.on('locale-changed', handleLocaleChange);
        return () => ipcRenderer.removeListener('locale-changed', handleLocaleChange);
    }, []);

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

    const [prompt, PromptModal] = useTextPrompt();
    const [selectPrompt, SelectPromptModal] = useSelectPrompt();

    const {
        connect: { execute: connect, isProcessing: isConnecting },
        disconnect: { execute: disconnect, isProcessing: isDisconnecting },
        run: { execute: run, isProcessing: isRunning },
        stop: { execute: stop, isProcessing: isStopping },
        reset: { execute: reset, isProcessing: isResetting },
        saveFileContent: {
            execute: saveFileContent,
            isProcessing: isUploading,
        },
    } = useSerialActions(showToast, setConnected, setLastPortSafe);

    const { isOperationRunning, lastProgress, setLastProgress } =
        useConnectionStatus(
            showToast,
            isConnected,
            lastPort,
            setConnected,
            setLastPortSafe
        );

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
        
        // Auto-detect ESP32/Arduino boards
        const esp32Keywords = ['CP210', 'CH340', 'FTDI', 'USB-SERIAL', 'USB SERIAL', 'Silicon Labs'];
        const autoPort = ports.find(p => 
            esp32Keywords.some(keyword => 
                (p.manufacturer && p.manufacturer.toUpperCase().includes(keyword)) ||
                (p.serialNumber && p.serialNumber.toUpperCase().includes(keyword)) ||
                (p.pnpId && p.pnpId.toUpperCase().includes(keyword))
            )
        );
        
        // If ESP32/Arduino detected, connect automatically
        if (autoPort) {
            showToast(`Auto-detected ${autoPort.manufacturer || 'board'} on ${autoPort.path}`);
            await connect(autoPort.path);
            return;
        }
        
        // Otherwise, let user select
        const selected = await selectPrompt({
            title: "Select a port to connect",
            options: ports.map((p) => `${p.path} ${p.manufacturer || ''}`).map(s => s.trim()),
        });
        if (selected) {
            const portPath = selected.split(' ')[0]; // Extract port path
            if (ports.some((p) => p.path === portPath)) {
                await connect(portPath);
            } else {
                showToast("Port not found.");
            }
        } else {
            showToast("Connection cancelled.");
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
        if (isChangingMode) {
            controlsLog.info("Mode change already in progress");
            return;
        }
        
        setIsChangingMode(true);
        
        // Navigate instantly (no page reload!)
        navigateToSplash();
        
        // Re-enable after brief delay to prevent rapid clicking
        setTimeout(() => {
            setIsChangingMode(false);
        }, 500);
    }, [isChangingMode]);
    
    const handleLINKApp = useCallback(() => {
        ipcRenderer?.send("open-linkApp-window");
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
                <img
                    src={cublocks}
                    alt="Cublocks Icon"
                    style={{ width: 140, height: 30 }}
                />
                <FileDropdown
                    onRequestSave={handleSave}
                    handleLoadClick={handleLoadClick}
                    lastSavedFileName={lastSavedFileName}
                    isDirty={isDirty}
                />

                <button
                    onClick={handleConnectToggle}
                    disabled={isConnecting || isDisconnecting}
                    style={{
                        ...selectStyle,
                        cursor:
                            isConnecting || isDisconnecting
                                ? "not-allowed"
                                : "pointer",
                        opacity: isConnecting || isDisconnecting ? 0.6 : 1,
                        transition:
                            "background-color 0.2s ease, opacity 0.2s ease",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                    }}
                >
                    <img
                        src={
                            isConnecting
                                ? loadingicon
                                : isDisconnecting
                                ? wifiicon
                                : isConnected
                                ? connecticon
                                : disconnectedicon
                        }
                        alt={
                            isConnecting
                                ? "Connecting"
                                : isDisconnecting
                                ? "Disconnecting"
                                : isConnected
                                ? "Disconnect"
                                : "Connect"
                        }
                        style={{
                            width: 18,
                            height: 18,
                            transition: "transform 0.3s ease, filter 0.3s ease",
                            filter: isConnected
                                ? "hue-rotate(0deg)brightness(1.2)"
                                : "hue-rotate(120deg)brightness(1.1)",
                        }}
                    />
                    {isConnecting
                        ? t('button.connecting', locale)
                        : isDisconnecting
                        ? t('button.disconnecting', locale)
                        : isConnected
                        ? `${t('button.disconnect', locale)} (${lastPort})`
                        : t('button.connect', locale)}
                </button>
                <Tutorials
                    label={t('button.tutorials', locale)}
                    onClick={() => setView("tutorials")}
                    style={{ ...selectStyle }}
                />
                <Debug label={t('button.debug', locale)} onClick={() => setView("debug")} />
                <Settings onClick={() => setView("settings")} />
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".cube"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                />
                <button
                    onClick={handleLINKApp}
                    style={{
                        marginLeft: "auto",
                        
                        ...selectStyle,
                        backgroundColor:"#574f9f",
                        // justifyContent: "flex-end",
                        transition: "background-color 0.2s ease",
                    }}
                >
                    LINK App
                </button>
                <button
                    onClick={handleChangeMode}
                    disabled={isChangingMode}
                    style={{
                        marginLeft: "auto",
                        ...selectStyle,
                        justifyContent: "flex-end",
                        transition: "background-color 0.2s ease",
                        cursor: isChangingMode ? "not-allowed" : "pointer",
                        opacity: isChangingMode ? 0.6 : 1,
                    }}
                >
                    {isChangingMode ? "Navigating..." : "Change Mode"}
                </button>
                <About label="About" onClick={() => setView("about")} />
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
                    isRunning={isRunning}
                    isUploading={isUploading}
                    isStopping={isStopping}
                    isResetting={isResetting}
                    isOperationRunning={isOperationRunning}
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

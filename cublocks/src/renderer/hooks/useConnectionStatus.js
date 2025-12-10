import { useState, useEffect } from "react";
import { getLogger } from "../../common/logger";

const connectionLog = getLogger('renderer:connection-status');
const { ipcRenderer } = window.require("electron");

const useConnectionStatus = (
    showToast,
    isConnected,
    lastPort,
    setConnected,
    setLastPortSafe
) => {
    const [isOperationRunning, setIsOperationRunning] = useState(false);
    const [lastProgress, setLastProgress] = useState({});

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
    }, [showToast, setConnected]);

    useEffect(() => {
        const tryReconnect = async () => {
            if (!lastPort || isConnected) return;
            try {
                const ports = await ipcRenderer.invoke("serial_loadPorts");
                if (!ports.some((p) => p.path === lastPort)) {
                    showToast(
                        `Last port ${lastPort} not found. Please select a new port.`
                    );
                    setLastPortSafe("");
                    return;
                }
                const { execute: connect } = useSerialActions(
                    showToast,
                    setConnected,
                    setLastPortSafe
                ).connect;
                await connect(lastPort);
            } catch (err) {
                connectionLog.warn("Auto-reconnect failed:", err.message);
                showToast(
                    `Auto-reconnect to ${lastPort} failed: ${err.message}`
                );
                setLastPortSafe("");
            }
        };
        tryReconnect();
    }, [lastPort, isConnected, showToast, setLastPortSafe]);

    return { isOperationRunning, lastProgress, setLastProgress };
};

export default useConnectionStatus;

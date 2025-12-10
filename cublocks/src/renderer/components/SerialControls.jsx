import React, { useState, useEffect } from "react";
import { getLogger } from "../../common/logger";

const serialLog = getLogger('renderer:serialcontrols');
import { t, getCurrentLocale } from "../i18n/roboticsTranslations";
import playicon from "../../../public/icons8-play-button-48.png"; // Adjust path based on file location
import stopicon from "../../../public/icons8-stop-button-48.png"; // Adjust path based on file location
import uploadicon from "../../../public/icons8-upload-to-cloud-48.png"; // Adjust path based on file location
import reseticon from "../../../public/icons8-reset-48.png"; // Adjust path based on file location

const SerialControls = ({
    isConnected,
    lastPort,
    isRunning,
    isUploading,
    isStopping,
    isResetting,
    isOperationRunning,
    handleRun,
    handleUpload,
    handleStop,
    handleReset,
}) => {
    const [locale, setLocale] = useState(getCurrentLocale());
    const { ipcRenderer } = window.require("electron");

    useEffect(() => {
        const handleLocaleChange = (_event, localeCode) => {
            serialLog.info('SerialControls: locale changed to', localeCode);
            setLocale(localeCode);
        };
        ipcRenderer.on('locale-changed', handleLocaleChange);
        return () => ipcRenderer.removeListener('locale-changed', handleLocaleChange);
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
        <div
            style={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                justifyContent: "flex-end",
                marginLeft: "auto",
            }}
        >
            <button
                onClick={handleRun}
                disabled={isRunning || !isConnected || isOperationRunning}
                style={{
                    ...selectStyle,
                    margin: 5,
                    backgroundColor: "#26cf45",
                    opacity: isRunning || !isConnected || isOperationRunning ? 0.5 : 1,
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                }}
            >
                <img src={playicon} alt="Run" style={{width: 18, height:18}} />
                {isRunning ? t('button.running', locale) : t('button.run', locale)}
            </button>
            
            <button
                onClick={handleStop}
                disabled={isStopping || !isConnected}
                style={{
                    ...selectStyle,
                    margin: 5,
                    backgroundColor: "#FF0000",
                    opacity: isStopping || !isConnected ? 0.5 : 1,
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                }}
            >
                <img src={stopicon} alt="Stop" style={{width: 18, height:18}} />
                {isStopping ? t('button.stopping', locale) : t('button.stop', locale)}
            </button>
            <button
                onClick={handleUpload}
                disabled={isUploading || !isConnected || isOperationRunning}
                style={{
                    ...selectStyle,
                    margin: 5,
                    backgroundColor: "#652FB5",
                    opacity: isUploading || !isConnected || isOperationRunning ? 0.5 : 1,
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                }}
            >
                <img src={uploadicon} alt="Upload" style={{width: 18, height:18}} />
                {isUploading ? t('button.uploading', locale) : t('button.upload', locale)}
            </button>
            <button
                onClick={handleReset}
                disabled={isResetting || !isConnected || isOperationRunning}
                style={{
                    ...selectStyle,
                    margin: 5,
                    backgroundColor: "#C47C08",
                    opacity: isResetting || !isConnected || isOperationRunning ? 0.5 : 1,
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                }}
            >
                <img src={reseticon} alt="Stop" style={{width: 18, height:18}} />
                {isResetting ? t('button.resetting', locale) : t('button.reset', locale)}
            </button>
        </div>
    );
};

export default SerialControls;

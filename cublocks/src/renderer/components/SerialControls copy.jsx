import React from "react";
import "./SerialControls.css";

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
    return (
        <div className="serial-controls-container">
            <button
                className="serial-button run-button"
                onClick={handleRun}
                disabled={isRunning || !isConnected || isOperationRunning}
            >
                {isRunning ? "Running..." : "▶ Run"}
            </button>
            <button
                className="serial-button upload-button"
                onClick={handleUpload}
                disabled={isUploading || !isConnected || isOperationRunning}
            >
                {isUploading ? "Uploading..." : "⬆ Upload"}
            </button>
            <button
                className="serial-button stop-button"
                onClick={handleStop}
                disabled={isStopping || !isConnected}
            >
                {isStopping ? "Stopping..." : "⏹ Stop"}
            </button>
            <button
                className="serial-button reset-button"
                onClick={handleReset}
                disabled={isResetting || !isConnected || isOperationRunning}
            >
                {isResetting ? "Resetting..." : "♻ Reset"}
            </button>
        </div>
    );
};

export default SerialControls;

import React, { useState } from "react";
import Controls from "./Controls";
import ReplTerminal from "./ReplTerminal";
const config = require("../../../config/default");

/**
 * Parent that owns serial connection state and shares it with children.
 * Pass through any other props you already use in Conxtrols (projectName, showToast, etc.)
 */
export default function SerialWorkspace(props) {
    const [isConnected, setIsConnected] = useState(false);
    const [lastPort, setLastPort] = useState(
        localStorage.getItem("lastPort") || ""
    );

    return (
        <>
            <Controls
                {...props}
                isConnected={isConnected}
                onConnectionChange={setIsConnected}
                lastPort={lastPort}
                onLastPortChange={(p) => {
                    setLastPort(p || "");
                    if (p) localStorage.setItem("lastPort", p);
                    else localStorage.removeItem("lastPort");
                }}
            />

            <div style={{ marginTop: 10 }}>
                <ReplTerminal
                    isConnected={isConnected}
                    defaultPortPath={lastPort}
                    defaultBaud={config.serial.baudRate}
                    height={420}
                    visible
                />
            </div>
        </>
    );
}

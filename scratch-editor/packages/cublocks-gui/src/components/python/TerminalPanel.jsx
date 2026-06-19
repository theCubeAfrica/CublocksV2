import React from "react";
import styles from "./TerminalPanel.css";

export default function TerminalPanel({
    terminalOutput,
    terminalEndRef,
    sendTerminalCommand,
}) {
    return (
        <div className={styles.terminalContainer}>
            <div className={styles.output}>
                {terminalOutput}
                <div ref={terminalEndRef}></div>
            </div>

            <div className={styles.inputBar}>
                <span className={styles.prompt}>▶</span>

                <input
                    className={styles.input}
                    type="text"
                    placeholder="Type a command..."
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            const cmd = e.target.value;
                            sendTerminalCommand(cmd);
                            e.target.value = "";
                        }
                    }}
                />
            </div>
        </div>
    );
}

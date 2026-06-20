import React from "react";

export default function OutputConsole({ output }) {
    return (
        <div
            style={{
                height: "160px",
                background: "#1e1e1e",
                color: "#d4d4d4",
                padding: "10px",
                overflowY: "auto",
                fontFamily: "monospace",
                fontSize: "13px",
                borderTop: "1px solid #333",
            }}
        >
            <div style={{ marginBottom: "8px", color: "#4CAF50" }}>OUTPUT</div>

            {output.length === 0 ? (
                <div style={{ color: "#888" }}>No output</div>
            ) : (
                output.map((line, index) => <div key={index}>{line}</div>)
            )}
        </div>
    );
}

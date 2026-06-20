import React from "react";

export default function ErrorPanel({ diagnostics }) {
    if (!diagnostics || diagnostics.length === 0) return null;

    return (
        <div
            style={{
                maxHeight: "120px",
                overflowY: "auto",
                borderTop: "1px solid #ddd",
                background: "#fafafa",
                padding: "8px",
                fontSize: "12px",
            }}
        >
            <div
                style={{
                    fontWeight: "bold",
                    marginBottom: "6px",
                }}
            >
                Problems ({diagnostics.length})
            </div>

            {diagnostics.map((item, index) => (
                <div
                    key={index}
                    style={{
                        padding: "4px 0",
                        color:
                            item.severity === 8
                                ? "#d32f2f"
                                : "#f57c00",
                    }}
                >
                    {item.severity === 8 ? "❌" : "⚠️"} Line{" "}
                    {item.startLineNumber}: {item.message}
                </div>
            ))}
        </div>
    );
}
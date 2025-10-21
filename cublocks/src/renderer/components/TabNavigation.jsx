import React from "react";

const TabNavigation = ({ view, setView }) => {
    const baseStyle = {
        borderRadius: "12px",
        padding: "8px 12px",
        border: "1px solid rgba(255, 255, 255, 0.18)",
        background: "transparent",
        backdropFilter: "blur(6px)",
        boxShadow: "0 3px 6px rgba(0, 0, 0, 0.08)",
        color: "#F0E6E6",
        fontSize: "14px",
        cursor: "pointer",
        transition: "all 0.18s ease",
        WebkitAppearance: "none",
        MozAppearance: "none",
        appearance: "none",
        outline: "none",
        margin: 5,
    };

    const activeColors = {
        blockly: "#0F3E09",
        editor: "#652FB5",
        terminal: "#1DAD4C",
    };

    const renderTab = (key, label) => {
        const isActive = view === key;
        return (
            <button
                role="tab"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setView(key)}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setView(key);
                    }
                }}
                style={{
                    ...baseStyle,
                    backgroundColor: isActive ? activeColors[key] : "rgba(255,255,255,0.04)",
                    color: isActive ? "#ffffff" : "#F0E6E6",
                    boxShadow: isActive ? "0 6px 14px rgba(0,0,0,0.18)" : baseStyle.boxShadow,
                    transform: isActive ? "translateY(-1px)" : "none",
                }}
            >
                {label}
            </button>
        );
    };

    return (
        <div role="tablist" aria-label="View tabs" style={{ display: "flex", alignItems: "center" }}>
            {renderTab("blockly", "Code")}
            {renderTab("editor", "Editor")}
            {renderTab("terminal", "Terminal")}
        </div>
    );
};

export default TabNavigation;

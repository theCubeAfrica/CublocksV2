// TabNavigation.js
import React from "react";

// Import the PNGs – Vite/Webpack will bundle them and give a hashed URL
import blocksIcon from "../../icon/icon--code.svg";
import codeIcon from "../../icon/icons8-code-96.png";

const TabNavigation = ({ view, setView }) => {
    const baseStyle = {
        borderRadius: "12px",
        padding: "8px 12px",
        border: "1px solid rgba(255, 255, 255, 0.18)",
        background: "transpalent",
        backdropFilter: "blur(6px)",
        boxShadow: "0 3px 6px rgba(0,0,0,0.08)",
        color: "#F0E6E6",
        fontSize: "14px",
        cursor: "pointer",
        transition: "all 0.18s ease",
        WebkitAppearance: "none",
        MozAppearance: "none",
        appearance: "none",
        outline: "none",
        margin: 5,
        display: "flex",
        alignItems: "center",
        gap: 6,
    };

    const activeColors = {
        blockly: "#1DAD4C",
        editor: "#652FB5",
    };

    // Map each view → label + icon
    const tabs = [
        { key: "blockly", label: "Code", icon: blocksIcon },
        { key: "editor", label: "Python", icon: codeIcon },
    ];

    const renderTab = ({ key, label, icon }) => {
        const isActive = view === key;

        return (
            <button
                role="tab"
                aria-selected={isActive}
                aria-label={`${label} view`}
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
                    backgroundColor: isActive
                        ? activeColors[key]
                        : "rgba(255, 255, 255, 0.84)",
                    color: isActive ? "#ffffff" : "#ef1065",
                    boxShadow: isActive
                        ? "0 6px 14px rgba(0,0,0,0.18)"
                        : baseStyle.boxShadow,
                    transform: isActive ? "translateY(-1px)" : "none",
                }}
            >
                {/* Decorative icon – alt="" + aria-hidden */}
                <img
                    src={icon}
                    alt=""
                    aria-hidden="true"
                    style={{
                        width: 18,
                        height: 18,
                        filter: isActive ? "brightness(1)" : "brightness(0.85)",
                    }}
                />
                <span>{label}</span>
            </button>
        );
    };

    return (
        <div
            role="tablist"
            aria-label="Coding view tabs"
            style={{ display: "flex", alignItems: "center" }}
        >
            {tabs.map(renderTab)}
        </div>
    );
};

export default TabNavigation;

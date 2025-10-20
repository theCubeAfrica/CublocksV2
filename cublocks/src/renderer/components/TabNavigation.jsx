import React from "react";

const TabNavigation = ({ view, setView }) => {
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
        <div style={{ display: "flex" }}>
            <button
                onClick={() => setView("blockly")}
                style={{
                    margin: 5,
                    ...selectStyle,
                    backgroundColor: view === "blockly" ? "#0F3E09" : "#0F3E09",
                }}
            >
                Code
            </button>
            <button
                onClick={() => setView("editor")}
                style={{
                    margin: 5,
                    ...selectStyle,
                    backgroundColor: view === "editor" ? "#652FB5" : "#652FB5",
                }}
            >
                Editor
            </button>
            <button
                onClick={() => setView("terminal")}
                style={{
                    margin: 5,
                    ...selectStyle,
                    backgroundColor:
                        view === "terminal" ? "#1DAD4C" : "#1DAD4C",
                }}
            >
                Terminal
            </button>
        </div>
    );
};

export default TabNavigation;

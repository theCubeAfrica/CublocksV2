import React from "react";

const Tabs = ({ view, setView }) => (
    <div style={{ display: "flex", borderBottom: "1px solid #ccc" }}>
        <button
            onClick={() => setView("blockly")}
            style={{
                padding: 10,
                borderBottom: view === "blockly" ? "3px solid blue" : "none",
            }}
        >
            🔧 Blockly
        </button>
        <button
            onClick={() => setView("editor")}
            style={{
                padding: 10,
                borderBottom: view === "editor" ? "3px solid blue" : "none",
            }}
        >
            📝 Editor
        </button>
        <button onClick={() => setView("terminal")}>🖥 Terminal</button>
    </div>
);

export default Tabs;

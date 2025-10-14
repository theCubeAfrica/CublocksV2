import React from "react";

const Tabs = ({ view, setView }) => (
    <div style={{ display: "flex", borderBottom: "1px solid #ccc" }}>
        <button
            onClick={() => setView("blockly")}
            style={{
                paddingTop: 10,
                paddingBottom: 0,
                paddingLeft: 100,
                paddingRight: 100,
                borderBottom: view === "blockly" ? "3px solid blue" : "none",
                backgroundColor: "red",
                borderRadius: "25% 25% 0% 0%",
            }}
        >
            Blockly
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

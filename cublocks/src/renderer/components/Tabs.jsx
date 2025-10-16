import React from "react";

const Tabs = ({ view, setView }) => (
    <div style={{ display: "flex", padding: "2px", backgroundColor: "#098FC8" }}>
        <button
            onClick={() => setView("blockly")}
            style={{
                padding: 10,
                paddingLeft: 30,
                paddingRight: 30,
                margin: 5,
                backgroundColor: view === "blockly" ? "#298077" : "#298077",
                borderRadius: "15px 15px 15px 15px",
                border: "1px solid white",
            }}
        >
            Code
        </button>
        <button
            onClick={() => setView("editor")}
            style={{
                padding: 10,
                paddingLeft: 30,
                paddingRight: 30,
                margin: 5,
                backgroundColor: view === "editor" ? "#7855ff" : "#7855ff",
                borderRadius: "15px 15px 15px 15px",
                border: "1px solid white",
            }}
        >
            Editor
        </button>
        <button
            onClick={() => setView("terminal")}
            style={{
                padding: 10,
                paddingLeft: 30,
                paddingRight: 30,
                margin: 5,
                backgroundColor: view === "terminal" ? "#26cf45" : "#26cf45",
                borderRadius: "15px 15px 15px 15px",
                border: "1px solid white",
            }}
        >
            Terminal
        </button>
    </div>
);

export default Tabs;

import React from "react";

const Tabs = ({ view, setView }) => (
    <div style={{ display: "flex"}}>
        <button
            onClick={() => setView("blockly")}
            style={{
                padding: "10px",
                paddingLeft: 30,
                paddingRight: 30,
                borderBottom: view === "blockly",
                backgroundColor: "pink",
                borderRadius: "25px 25px 0px 0px",
            }}
        >
            code
        </button>
        <button
            onClick={() => setView("editor")}
            style={{
                padding: "10px",
                paddingLeft: 30,
                paddingRight: 30,
                borderBottom: view === "editor",
                backgroundColor: "pink",
                borderRadius: "25px 25px 0px 0px",
            }}
        >
            Editor
        </button>
        <button onClick={() => setView("terminal")} 
            style={{
                padding: "10px",
                paddingLeft: 30,
                paddingRight: 30,
                borderBottom: view === "terminal",
                backgroundColor: "pink",
                borderRadius: "25px 25px 0px 0px",
            }}
        >
            Terminal
        </button>
    </div>
);

export default Tabs;

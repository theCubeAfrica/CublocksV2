import React from "react";
import "./TabNavigation.css";

const TabNavigation = ({ view, setView }) => {
    return (
        <div className="tab-navigation-container">
            <button
                className="tab-button code-button"
                onClick={() => setView("blockly")}
            >
                Code
            </button>
            <button
                className="tab-button editor-button"
                onClick={() => setView("editor")}
            >
                Editor
            </button>
            <button
                className="tab-button terminal-button"
                onClick={() => setView("terminal")}
            >
                Terminal
            </button>
        </div>
    );
};

export default TabNavigation;

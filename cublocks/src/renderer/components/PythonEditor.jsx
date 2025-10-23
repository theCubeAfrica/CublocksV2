import React, { useRef, useEffect } from "react";
import PropTypes from "prop-types";
import AceEditor from "react-ace";
import ReplTerminal from "./ReplTerminal";

// Import Ace editor dependencies
import "ace-builds/src-noconflict/mode-python";
import "ace-builds/src-noconflict/theme-github_dark";
import "ace-builds/src-noconflict/theme-github";
import "ace-builds/src-noconflict/theme-monokai";
import "ace-builds/src-noconflict/theme-solarized_dark";
import "ace-builds/src-noconflict/theme-solarized_light";
import "ace-builds/src-noconflict/theme-dracula";
import "ace-builds/src-noconflict/theme-tomorrow_night";
import "ace-builds/src-noconflict/theme-tomorrow";

// Constants
const FONT_SIZES = [12, 14, 16, 18, 20, 24];
const THEMES = [
    { value: "github_dark", label: "GitHub Dark" },
    { value: "github", label: "GitHub Light" },
    { value: "monokai", label: "Monokai" },
    { value: "solarized_dark", label: "Solarized Dark" },
    { value: "solarized_light", label: "Solarized Light" },
    { value: "dracula", label: "Dracula" },
    { value: "tomorrow_night", label: "Tomorrow Night" },
    { value: "tomorrow", label: "Tomorrow" },
];

// CSS styles
const styles = {
    editorContainer: {
        display: "flex",
        flexDirection: "row", // Changed to row for left column
        border: "15px solid #dfdbd6ff",
        borderRadius: "20px",
        margin: "12px",
        height: "100%",
        minWidth: "600px",
        overflow: "hidden",
    },
    leftColumn: {
        width: "5%",
        backgroundColor: "#dfdbd6ff", // Same as border color
        flexShrink: 0, // Prevent shrinking
    },
    editorContent: {
        display: "flex",
        flexDirection: "column",
        flex: 1, // Take remaining space
        height: "100%",
    },
    editorToolbar: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "10px",
        backgroundColor: "#f5f5f5",
        borderBottom: "1px solid #dfdbd6ff",
        flexShrink: 0,
    },
    editorLabel: {
        fontSize: "14px",
        fontWeight: "500",
    },
    selectGlassmorphism: {
        padding: "5px",
        borderRadius: "5px",
        border: "1px solid #ccc",
        background: "rgba(255, 255, 255, 0.1)",
        fontSize: "14px",
        cursor: "pointer",
    },
    aceEditor: {
        width: "100%",
        minHeight: "100px",
        flex: 1, // Take remaining space after toolbar and terminal
    },
    replTerminal: {
        height: "10%", // Fixed 10% height for terminal
        width: "100%",
        minHeight: "50px", // Ensure usability
        flexShrink: 0, // Prevent compression
        borderTop: "1px solid #dfdbd6ff",
        backgroundColor: "#1e1e1e",
        color: "#ffffff",
        overflow: "auto",
    },
};

// Editor toolbar component
const EditorToolbar = ({
    editorTheme,
    fontSize,
    handleThemeChange,
    handleFontSizeChange,
}) => (
    <div style={styles.editorToolbar}>
        <label htmlFor="theme-select" style={styles.editorLabel}>
            Theme:
        </label>
        <select
            id="theme-select"
            value={editorTheme}
            onChange={(e) => handleThemeChange(e.target.value)}
            style={styles.selectGlassmorphism}
        >
            {THEMES.map(({ value, label }) => (
                <option key={value} value={value} className="editor-option">
                    {label}
                </option>
            ))}
        </select>

        <label htmlFor="font-select" style={styles.editorLabel}>
            Font Size:
        </label>
        <select
            id="font-select"
            value={fontSize}
            onChange={(e) => handleFontSizeChange(Number(e.target.value))}
            style={styles.selectGlassmorphism}
        >
            {FONT_SIZES.map((size) => (
                <option key={size} value={size} className="editor-option">
                    {size}px
                </option>
            ))}
        </select>
    </div>
);

// Main PythonEditor component
const PythonEditor = ({
    code,
    setCode,
    editorTheme,
    fontSize,
    handleThemeChange,
    handleFontSizeChange,
    setIsDirty,
}) => {
    const terminalDiv = useRef(null);
    const aceEditorRef = useRef(null);

    // Force AceEditor to resize on mount
    useEffect(() => {
        if (aceEditorRef.current) {
            aceEditorRef.current.editor.resize();
            console.log("Ace editor resized on mount");
        }
    }, []);

    return (
        <div style={styles.editorContainer}>
            <div style={styles.leftColumn} />
            <div style={styles.editorContent}>
                <EditorToolbar
                    editorTheme={editorTheme}
                    fontSize={fontSize}
                    handleThemeChange={handleThemeChange}
                    handleFontSizeChange={handleFontSizeChange}
                />
                <AceEditor
                    mode="python"
                    theme={editorTheme}
                    name="code-editor"
                    fontSize={fontSize}
                    showGutter
                    highlightActiveLine
                    value={code}
                    onChange={(value) => {
                        setCode(value);
                        setIsDirty(true);
                    }}
                    onLoad={(editor) => {
                        aceEditorRef.current = { editor };
                    }}
                    setOptions={{
                        tabSize: 4,
                        useWorker: false,
                        showPrintMargin: false,
                        enableBasicAutocompletion: true,
                        enableLiveAutocompletion: true,
                    }}
                    style={styles.aceEditor}
                />
                <ReplTerminal
                    ref={terminalDiv}
                    style={styles.replTerminal}
                />
            </div>
        </div>
    );
};

// PropTypes for type checking
PythonEditor.propTypes = {
    code: PropTypes.string.isRequired,
    setCode: PropTypes.func.isRequired,
    editorTheme: PropTypes.oneOf(THEMES.map((theme) => theme.value)).isRequired,
    fontSize: PropTypes.number.isRequired,
    handleThemeChange: PropTypes.func.isRequired,
    handleFontSizeChange: PropTypes.func.isRequired,
    setIsDirty: PropTypes.func.isRequired,
};

EditorToolbar.propTypes = {
    editorTheme: PropTypes.oneOf(THEMES.map((theme) => theme.value)).isRequired,
    fontSize: PropTypes.number.isRequired,
    handleThemeChange: PropTypes.func.isRequired,
    handleFontSizeChange: PropTypes.func.isRequired,
};

export default PythonEditor;
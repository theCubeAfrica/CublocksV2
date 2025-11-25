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
        flexDirection: "row",
        border: "15px solid #dfdbd6ff",
        borderRadius: "20px",
        margin: "12px",
        height: "100%",
        minWidth: "600px",
        overflow: "hidden",
    },
    leftColumn: {
        width: "5%",
        backgroundColor: "#dfdbd6ff",
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "10px",
        padding: "10px 0",
    },
    editorContent: {
        display: "flex",
        flexDirection: "column",
        flex: 1,
        height: "100%",
    },
    editorLabel: {
        fontSize: "14px",
        fontWeight: "500",
        textAlign: "center",
        color: "#da2121",
    },
    selectTheme: {
        width: "24px",
        height: "24px",
        borderRadius: "50%",
        fontSize: "14px",
        padding: "0",
        border: "1px solid #7a3ff0",
        background: "#7a3ff0", // Red background
        cursor: "pointer",
        textAlign: "center",
        appearance: "none",
        color: "#7a3ff0",
        lineHeight: "30px",
    },
    selectFont: {
        width: "24px",
        height: "24px",
        borderRadius: "50%",
        fontSize: "14px",

        padding: "0",
        border: "1px solid #2ecc71",
        background: "#2ecc71", // Red background
        cursor: "pointer",
        textAlign: "center",
        appearance: "none",
        color: "#2ecc71",
        lineHeight: "30px",
    },
    aceEditor: {
        width: "100%",
        height: "70%",
        minHeight: "100px",
    },
};

// Editor toolbar component (now for left column)
const EditorToolbar = ({
    editorTheme,
    fontSize,
    handleThemeChange,
    handleFontSizeChange,
}) => (

    <div style={styles.leftColumn}>
        <select
            id="theme-select"
            value={editorTheme}
            onChange={(e) => handleThemeChange(e.target.value)}
            style={styles.selectTheme}
            title="Select Theme"
        >
            {THEMES.map(({ value, label }) => (
                <option key={value} value={value} className="editor-option">
                    {label}
                </option>
            ))}
        </select>
        <label htmlFor="theme-select" style={styles.editorLabel}>
            Theme
        </label>
        {/* <select
            id="font-select"
            value={fontSize}
            onChange={(e) => handleFontSizeChange(Number(e.target.value))}
            style={styles.selectFont}
            title="Select Font Size"
        >
            {FONT_SIZES.map((size) => (
                <option key={size} value={size} className="editor-option">
                    {size}
                </option>
            ))}
            
        </select> */}
        {/* <label htmlFor="font-select" style={styles.editorLabel}>
            Font
        </label> */}
        { handleFontSizeChange(20)}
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
            <EditorToolbar
                editorTheme={editorTheme}
                fontSize={fontSize}
                handleThemeChange={handleThemeChange}
                handleFontSizeChange={handleFontSizeChange}
            />
            <div style={styles.editorContent}>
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
                <ReplTerminal ref={terminalDiv} />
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

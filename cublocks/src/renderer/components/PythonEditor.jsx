import React from "react";
import PropTypes from 'prop-types';
import AceEditor from "react-ace";

// Import Ace editor dependencies
import "ace-builds/src-noconflict/mode-python";

// VS Code themes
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
    { value: 'github_dark', label: 'GitHub Dark' },
    { value: 'github', label: 'GitHub Light' },
    { value: 'monokai', label: 'Monokai' },
    { value: 'solarized_dark', label: 'Solarized Dark' },
    { value: 'solarized_light', label: 'Solarized Light' },
    { value: 'dracula', label: 'Dracula' },
    { value: 'tomorrow_night', label: 'Tomorrow Night' },
    { value: 'tomorrow', label: 'Tomorrow' }
];

// Editor toolbar component
const EditorToolbar = ({ editorTheme, fontSize, handleThemeChange, handleFontSizeChange }) => (
    <div className="editor-toolbar">
        <label htmlFor="theme-select" className="editor-label">
            Theme:
        </label>
        <select
            id="theme-select"
            value={editorTheme}
            onChange={(e) => handleThemeChange(e.target.value)}
            className="select-glassmorphism"
        >
            {THEMES.map(({ value, label }) => (
                <option key={value} value={value} className="editor-option">
                    {label}
                </option>
            ))}
        </select>

        <label htmlFor="font-select" className="editor-label">
            Font Size:
        </label>
        <select
            id="font-select"
            value={fontSize}
            onChange={(e) => handleFontSizeChange(Number(e.target.value))}
            className="select-glassmorphism"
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
}) => (
    <div className="editor-container">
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
            width="100%"
            height="calc(100% - 40px)"
            fontSize={fontSize}
            showGutter
            highlightActiveLine
            value={code}
            onChange={(value) => {
                setCode(value);
                setIsDirty(true);
            }}
            setOptions={{
                tabSize: 4,
                useWorker: false,
                showPrintMargin: false,
                enableBasicAutocompletion: true,
                enableLiveAutocompletion: true,
            }}
        />
    </div>
);

// PropTypes for type checking
PythonEditor.propTypes = {
    code: PropTypes.string.isRequired,
    setCode: PropTypes.func.isRequired,
    editorTheme: PropTypes.oneOf(THEMES.map(theme => theme.value)).isRequired,
    fontSize: PropTypes.number.isRequired,
    handleThemeChange: PropTypes.func.isRequired,
    handleFontSizeChange: PropTypes.func.isRequired,
    setIsDirty: PropTypes.func.isRequired,
};

EditorToolbar.propTypes = {
    editorTheme: PropTypes.oneOf(THEMES.map(theme => theme.value)).isRequired,
    fontSize: PropTypes.number.isRequired,
    handleThemeChange: PropTypes.func.isRequired,
    handleFontSizeChange: PropTypes.func.isRequired,
};

export default PythonEditor;

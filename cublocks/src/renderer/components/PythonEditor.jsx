import React from "react";
import AceEditor from "react-ace";
import "ace-builds/src-noconflict/mode-python";
import "ace-builds/src-noconflict/theme-monokai";
import "ace-builds/src-noconflict/theme-chrome";

const PythonEditor = ({
    code,
    setCode,
    editorTheme,
    fontSize,
    handleThemeChange,
    handleFontSizeChange,
    setIsDirty,
}) => (
    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div
            style={{
                padding: 10,
                backgroundColor: "#eee",
                display: "flex",
                gap: 10,
                alignItems: "center",
            }}
        >
            <label>🎨 Theme:</label>
            <select
                value={editorTheme}
                onChange={(e) => handleThemeChange(e.target.value)}
            >
                <option value="monokai">Monokai</option>
                <option value="chrome">Chrome</option>
            </select>
            <label>🔠 Font Size:</label>
            <select
                value={fontSize}
                onChange={(e) => handleFontSizeChange(Number(e.target.value))}
            >
                {[12, 14, 16, 18, 20, 24].map((size) => (
                    <option key={size} value={size}>
                        {size}px
                    </option>
                ))}
            </select>
        </div>
        <AceEditor
            mode="python"
            theme={editorTheme}
            name="code-editor"
            width="100%"
            height="100%"
            fontSize={fontSize}
            showGutter
            highlightActiveLine
            value={code}
            onChange={(value) => {
                setCode(value);
                setIsDirty(true);
            }}
            setOptions={{ tabSize: 4, useWorker: false }}
            style={{ flex: 1 }}
        />
    </div>
);

export default PythonEditor;

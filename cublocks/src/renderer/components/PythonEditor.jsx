import React, { useRef, useEffect } from "react";
import { getLogger } from "../../common/logger";

const editorLog = getLogger('renderer:pythoneditor');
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
        borderRadius: "20px ",
        margin: "12px",
        width: "100%",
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
    hotReloadIndicator: {
        position: "absolute",
        top: "10px",
        right: "10px",
        background: "linear-gradient(45deg, #00ff88, #00cc66)",
        color: "white",
        padding: "4px 8px",
        borderRadius: "12px",
        fontSize: "11px",
        fontWeight: "600",
        display: "flex",
        alignItems: "center",
        gap: "4px",
        zIndex: 1000,
        opacity: 0,
        transition: "opacity 0.2s ease-in-out",
        boxShadow: "0 2px 8px rgba(0,255,136,0.3)",
    },
    hotReloadIndicatorVisible: {
        opacity: 1,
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
        <select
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

        </select>
        <label htmlFor="font-select" style={styles.editorLabel}>
            Font
        </label>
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
    isConnected = false,
    lastPort = "",
    isUpdatingCode = false,
}) => {
    const terminalDiv = useRef(null);
    const aceEditorRef = useRef(null);
    const resizerRef = useRef(null);
    const containerRef = useRef(null);

    // Terminal height state (default 30% of container)
    const [terminalHeight, setTerminalHeight] = React.useState(300);
    const [isResizing, setIsResizing] = React.useState(false);

    // Force AceEditor to resize on mount and when terminal height changes
    useEffect(() => {
        if (aceEditorRef.current) {
            aceEditorRef.current.editor.resize();
            editorLog.info("Ace editor resized on mount");
        }
    }, [terminalHeight]);

    // Handle mouse down on resizer
    const handleMouseDown = (e) => {
        e.preventDefault();
        setIsResizing(true);
    };

    // Handle mouse move during resize
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (!isResizing || !containerRef.current) return;

            const containerRect = containerRef.current.getBoundingClientRect();
            const newHeight = containerRect.bottom - e.clientY;

            // Constrain terminal height between 100px and 80% of container
            const minHeight = 100;
            const maxHeight = containerRect.height * 0.8;
            const clampedHeight = Math.max(minHeight, Math.min(newHeight, maxHeight));

            setTerminalHeight(clampedHeight);
        };

        const handleMouseUp = () => {
            if (isResizing) {
                setIsResizing(false);
            }
        };

        if (isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isResizing]);

    // Force AceEditor to update when code prop changes
    useEffect(() => {
        if (aceEditorRef.current && aceEditorRef.current.editor) {
            const editor = aceEditorRef.current.editor;
            if (editor.getValue() !== code) {
                editorLog.info("[PythonEditor] Updating AceEditor value:", code);
                const cursor = editor.getCursorPosition();
                editor.setValue(code || "", -1); // -1 keeps cursor position at start
                editor.moveCursorToPosition(cursor);
                // Force refresh to ensure the editor displays the new content
                setTimeout(() => {
                    editor.resize();
                    editor.renderer.updateFull();
                }, 0);
            }
        }
    }, [code]);

    // Force AceEditor to sync when component becomes visible
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (aceEditorRef.current && aceEditorRef.current.editor && !document.hidden) {
                const editor = aceEditorRef.current.editor;
                // Small delay to ensure the container is properly sized
                setTimeout(() => {
                    if (editor.getValue() !== code) {
                        editorLog.info("[PythonEditor] Syncing on visibility change:", code);
                        editor.setValue(code || "", -1);
                    }
                    editor.resize();
                    editor.renderer.updateFull();
                }, 100);
            }
        };

        // Listen for visibility changes (tab switches)
        document.addEventListener('visibilitychange', handleVisibilityChange);
        
        // Also check when component mounts/updates
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && aceEditorRef.current && aceEditorRef.current.editor) {
                    const editor = aceEditorRef.current.editor;
                    setTimeout(() => {
                        if (editor.getValue() !== code) {
                            editorLog.info("[PythonEditor] Syncing on intersection:", code);
                            editor.setValue(code || "", -1);
                        }
                        editor.resize();
                        editor.renderer.updateFull();
                    }, 100);
                }
            });
        }, { threshold: 0.1 });

        if (containerRef.current) {
            observer.observe(containerRef.current);
        }

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            observer.disconnect();
        };
    }, [code]);

    return (
        <div style={styles.editorContainer}>
            <EditorToolbar
                editorTheme={editorTheme}
                fontSize={fontSize}
                handleThemeChange={handleThemeChange}
                handleFontSizeChange={handleFontSizeChange}
            />
            <div ref={containerRef} style={{...styles.editorContent, position: 'relative'}}>
                {/* Hot Reload Indicator */}
                <div 
                    style={{
                        ...styles.hotReloadIndicator,
                        ...(isUpdatingCode ? styles.hotReloadIndicatorVisible : {})
                    }}
                >
                    <span style={{display: 'inline-block', animation: 'spin 1s linear infinite'}}>⚡</span>
                    Hot Reloading...
                </div>
                <style>
                    {`
                        @keyframes spin {
                            from { transform: rotate(0deg); }
                            to { transform: rotate(360deg); }
                        }
                    `}
                </style>
                <AceEditor
                    mode="python"
                    theme={editorTheme}
                    name="code-editor"
                    fontSize={fontSize}
                    showGutter
                    highlightActiveLine
                    value={code}
                    readOnly={true}
                    onLoad={(editor) => {
                        aceEditorRef.current = { editor };
                    }}
                    setOptions={{
                        tabSize: 4,
                        useWorker: false,
                        showPrintMargin: false,
                        basicAutocompletion: false,
                        liveAutocompletion: false,
                        readOnly: true,
                        highlightGutterLine: false,
                        highlightActiveLine: false,
                    }}
                    style={{
                        width: "100%",
                        height: `calc(100% - ${terminalHeight}px)`,
                        minHeight: "100px",
                        transition: "opacity 0.15s ease-in-out",
                        opacity: isUpdatingCode ? 0.9 : 1,
                    }}
                />
                {/* Resizer bar */}
                <div
                    ref={resizerRef}
                    onMouseDown={handleMouseDown}
                    style={{
                        height: "4px",
                        backgroundColor: isResizing ? "#007acc" : "#dfdbd6ff",
                        cursor: "ns-resize",
                        transition: isResizing ? "none" : "background-color 0.2s",
                        position: "relative",
                        zIndex: 10,
                    }}
                    onMouseEnter={(e) => {
                        if (!isResizing) e.currentTarget.style.backgroundColor = "#007acc";
                    }}
                    onMouseLeave={(e) => {
                        if (!isResizing) e.currentTarget.style.backgroundColor = "#dfdbd6ff";
                    }}
                />
                <div style={{
                    height: `${terminalHeight}px`,
                    overflow: "hidden"
                }}>
                    <ReplTerminal
                        ref={terminalDiv}
                        height={terminalHeight}
                        isConnected={isConnected}
                        defaultPortPath={lastPort}
                    />
                </div>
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

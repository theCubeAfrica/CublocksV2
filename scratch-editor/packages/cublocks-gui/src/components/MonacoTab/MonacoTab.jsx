import React from "react";
import Editor, { useMonaco, loader } from "@monaco-editor/react";

import {
    registerMicroPythonCompletions,
    registerMicroPythonHover,
} from "./micropythonCompletions";

import { runDiagnostics } from "./diagnostics/index.js";

const setupMonaco = () => {
    /// Load from static assets (works in both dev and packaged Electron)
    loader.config({
        paths: {
            // vs: "/static/monaco/min/vs",//dev in browser
            vs: "./static/monaco/min/vs", // electron
        },
    });
};

// Run once when module loads
setupMonaco();

export default function MonacoTab({
    code,
    language = "micropython",
    onCodeChange,
    onCursorChange,
    onDiagnosticsChange,
    onEditorReady,
}) {
    const monaco = useMonaco();
    const initializedRef = React.useRef(false);
    const editorRef = React.useRef(null);

    const editorLanguage = language === "micropython" ? "python" : language;

    const handleEditorDidMount = (editor, monacoInstance) => {
        editorRef.current = editor;
        onEditorReady?.({ editor, monaco: monacoInstance });

        editor.onDidChangeCursorPosition((e) => {
            onCursorChange?.({
                line: e.position.lineNumber,
                column: e.position.column,
            });
        });
    };

    React.useEffect(() => {
        return () => {
            if (diagnosticsTimeout.current) {
                clearTimeout(diagnosticsTimeout.current);
            }
        };
    }, []);

    React.useEffect(() => {
        if (!monaco || initializedRef.current) return;

        registerMicroPythonCompletions(monaco);
        registerMicroPythonHover(monaco);

        initializedRef.current = true;
    }, [monaco]);

    const runEditorDiagnostics = React.useCallback(async () => {
        if (!monaco || !editorRef.current) return;

        const model = editorRef.current.getModel();

        if (!model) return;
        console.log("Running diagnostics...");

        const markers = await runDiagnostics(monaco, model, language);
        console.log("Markers:", markers);

        onDiagnosticsChange?.(markers);
    }, [monaco, onDiagnosticsChange, language]);

    React.useEffect(() => {
        if (!editorRef.current || !monaco) return;

        const timer = setTimeout(() => {
            runEditorDiagnostics();
        }, 200);

        return () => clearTimeout(timer);
    }, [language, monaco]);

    const diagnosticsTimeout = React.useRef(null);

    const handleChange = (value) => {
        const updatedCode = value || "";

        onCodeChange(updatedCode);

        clearTimeout(diagnosticsTimeout.current);

        diagnosticsTimeout.current = setTimeout(async () => {
            await runEditorDiagnostics();
        }, 500);
    };

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
            }}
        >
            <Editor
                height="100%"
                language={editorLanguage}
                value={code}
                onChange={handleChange}
                onMount={handleEditorDidMount}
                theme="vs"
                options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    automaticLayout: true,
                    wordWrap: "on",
                    scrollBeyondLastLine: false,
                    tabSize: 4,

                    autoClosingBrackets: "always",
                    autoClosingQuotes: "always",

                    formatOnPaste: true,
                    formatOnType: true,

                    mouseWheelZoom: true,
                    smoothScrolling: true,
                    cursorBlinking: "smooth",
                    renderLineHighlight: "all",

                    quickSuggestions: true,
                    suggestOnTriggerCharacters: true,
                    acceptSuggestionOnEnter: "on",
                    tabCompletion: "on",

                    padding: {
                        top: 10,
                    },
                }}
            />
        </div>
    );
}

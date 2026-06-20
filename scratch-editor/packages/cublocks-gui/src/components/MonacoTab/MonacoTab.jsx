import React from "react";
import Editor, { useMonaco } from "@monaco-editor/react";

import {
    registerMicroPythonCompletions,
    registerMicroPythonHover,
} from "./micropythonCompletions";

import { runDiagnostics } from "./diagnostics";

export default function MonacoTab({
    code,
    onCodeChange,
    onCursorChange,
    onDiagnosticsChange,
}) {
    const monaco = useMonaco();

    const initializedRef = React.useRef(false);
    const editorRef = React.useRef(null);

    const handleEditorDidMount = (editor) => {
        editorRef.current = editor;

        editor.onDidChangeCursorPosition((e) => {
            onCursorChange?.({
                line: e.position.lineNumber,
                column: e.position.column,
            });
        });
    };

    React.useEffect(() => {
        if (!monaco || initializedRef.current) return;

        registerMicroPythonCompletions(monaco);
        registerMicroPythonHover(monaco);

        initializedRef.current = true;
    }, [monaco]);

    React.useEffect(() => {
    if (!monaco || !editorRef.current) return;

    const model = editorRef.current.getModel();

    if (model) {
        const markers = runDiagnostics(monaco, model);
        onDiagnosticsChange?.(markers);
    }
}, [monaco, code]);

    const handleChange = (value) => {
        console.log("handleChange fired");
        const updatedCode = value || "";

        onCodeChange(updatedCode);

        if (!monaco || !editorRef.current) return;

        const model = editorRef.current.getModel();

        if (model) {
            const markers = runDiagnostics(monaco, model);
            onDiagnosticsChange?.(markers);
        }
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
                defaultLanguage="python"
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

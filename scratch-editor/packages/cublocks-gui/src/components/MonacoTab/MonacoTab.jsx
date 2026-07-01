import React from "react";
import Editor, { useMonaco } from "@monaco-editor/react";

import {
    registerMicroPythonCompletions,
    registerMicroPythonHover,
} from "./micropythonCompletions";

import { runDiagnostics } from "./diagnostics/index.js";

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

        onEditorReady?.({
            editor,
            monaco: monacoInstance,
        });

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

    const runEditorDiagnostics = React.useCallback(async () => {
        if (!monaco || !editorRef.current) return;

        const model = editorRef.current.getModel();

        if (!model) return;

        const markers = await runDiagnostics(monaco, model, language);

        onDiagnosticsChange?.(markers);
    }, [monaco, onDiagnosticsChange, language]);

    React.useEffect(() => {
        runEditorDiagnostics();
    }, [code, runEditorDiagnostics]);

    const handleChange = async (value) => {
        const updatedCode = value || "";

        onCodeChange(updatedCode);

        await runEditorDiagnostics();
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

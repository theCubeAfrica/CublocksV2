import React from "react";
import Editor, { useMonaco } from "@monaco-editor/react";
import {
    registerMicroPythonCompletions,
    registerMicroPythonHover,
} from "./micropythonCompletions";

export default function MonacoTab({ code, onCodeChange, onCursorChange }) {
    const handleEditorDidMount = (editor) => {
        editor.onDidChangeCursorPosition((e) => {
            onCursorChange?.({
                line: e.position.lineNumber,
                column: e.position.column,
            });
        });
    };

    const monaco = useMonaco();

    React.useEffect(() => {
        if (!monaco) return;

        registerMicroPythonCompletions(monaco);
        registerMicroPythonHover(monaco);
    }, [monaco]);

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
                onChange={(value) => onCodeChange(value || "")}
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

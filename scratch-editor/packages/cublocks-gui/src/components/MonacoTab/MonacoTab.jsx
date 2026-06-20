import React from "react";
import Editor from "@monaco-editor/react";

export default function MonacoTab({ code, onCodeChange }) {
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
                theme="vs"
                options={{
                    minimap: {
                        enabled: false,
                    },
                    fontSize: 14,
                    automaticLayout: true,
                    wordWrap: "on",
                    scrollBeyondLastLine: false,
                    tabSize: 4,
                }}
            />
        </div>
    );
}

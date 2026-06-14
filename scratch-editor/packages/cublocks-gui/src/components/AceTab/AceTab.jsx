import React from "react";
import AceEditor from "react-ace";

import "ace-builds/src-noconflict/mode-python";
import "ace-builds/src-noconflict/theme-chrome";

export default function AceTab({ code, onCodeChange }) {
    ;
    return (
        <div
            style={{
                width: "100%",
                height: "100%",
            }}
        >
            <AceEditor
                mode="python"
                theme="chrome"
                value={code}
                onChange={onCodeChange}
                name="ace-editor"
                width="100%"
                height="100%"
                fontSize={14}
                setOptions={{
                    enableBasicAutocompletion: true,
                    enableLiveAutocompletion: true,
                    showLineNumbers: true,
                }}
            />
        </div>
    );
}

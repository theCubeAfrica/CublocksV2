import React, { useState } from "react";
import AceEditor from "react-ace";

import "ace-builds/src-noconflict/mode-python";
// import "ace-builds/src-noconflict/theme-monokai";
// import "ace-builds/src-noconflict/theme-github"; // light theme
// import "ace-builds/src-noconflict/theme-xcode"; // light theme
// import "ace-builds/src-noconflict/theme-textmate"; // light theme
import "ace-builds/src-noconflict/theme-chrome"; // light theme

export default function AceTab({ initialCode = "", onCodeChange }) {
    const [code, setCode] = useState(initialCode);

    const handleChange = (newCode) => {
        setCode(newCode);
        if (onCodeChange) onCodeChange(newCode);
    };

    return (
        <div style={{ width: "100%", height: "100%" }}>
            <AceEditor
                mode="python"
                theme="chrome"
                value={code}
                onChange={handleChange}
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

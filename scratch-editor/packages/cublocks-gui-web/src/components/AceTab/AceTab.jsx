import React, { useState, useEffect } from "react";
import AceEditor from "react-ace";

import "ace-builds/src-noconflict/mode-python";
import "ace-builds/src-noconflict/theme-chrome";

export default function AceTab({
    initialCode = "",
    onCodeChange,
    generatedCode,
}) {
    const [code, setCode] = useState(initialCode);
    const [isUserTyping, setIsUserTyping] = useState(false);

    // Update code when generatedCode prop changes (from blocks)
    useEffect(() => {
        if (!isUserTyping && generatedCode && generatedCode !== code) {
            setCode(generatedCode);
            if (onCodeChange) onCodeChange(generatedCode);
        }
    }, [generatedCode, isUserTyping]);

    const handleChange = (newCode) => {
        setCode(newCode);
        setIsUserTyping(true);
        if (onCodeChange) onCodeChange(newCode);
    };

    const handleBlur = () => {
        setIsUserTyping(false);
    };

    return (
        <div style={{ width: "100%", height: "100%" }}>
            <AceEditor
                mode="python"
                theme="chrome"
                value={code}
                onChange={handleChange}
                onBlur={handleBlur}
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

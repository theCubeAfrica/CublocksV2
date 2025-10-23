import React, { forwardRef } from "react";

const BlocklyEditor = forwardRef(({ visible }, ref) => (
    <div
        ref={ref}
        style={{
            flex: 1,
            display: visible ? "block" : "none",
            border: "10px solid #dfdbd6ff",
            margin: "12px",
            height: "100%",
            minWidth: "600px",
            borderRadius: "20px",
        }}
    />
));

export default BlocklyEditor;

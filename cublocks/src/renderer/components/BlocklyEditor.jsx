import React, { forwardRef } from "react";

const BlocklyEditor = forwardRef(({ visible }, ref) => (
    <div
        ref={ref}
        style={{
            flex: 1,
            display: visible ? "block" : "none",
            border: "1px solid #ccc",
            height: "100%",
            width: "100%",
        }}
    />
));

export default BlocklyEditor;

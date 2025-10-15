import React, { forwardRef } from "react";

const BlocklyEditor = forwardRef(({ visible }, ref) => (
    <div
        ref={ref}
        style={{
            flex: 1,
            display: visible ? "block" : "none",
            border: "1px solid #ccc",
            // height: "50%",
            // width: "50%",
        }}
    />
));

export default BlocklyEditor;

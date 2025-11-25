import React, { forwardRef } from "react";

const BlocklyEditor = forwardRef(({ visible }, ref) => (
    <div
        ref={ref}
        style={{
            flex: 1,
            display: visible ? "block" : "none",
            border: "15px solid #dfdbd6ff",
            margin: "12px",
            height: "100%",
            minWidth: "600px",
            borderRadius: "20px",
            overflow: "visible", // FIXED: Allow blocks to be dragged outside boundaries
            position: "relative", // Ensure proper stacking
        }}
    />
));

export default BlocklyEditor;

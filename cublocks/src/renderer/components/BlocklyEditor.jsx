import React, { forwardRef } from "react";

const BlocklyEditor = forwardRef(({ visible }, ref) => (
    <div
        ref={ref}
        style={{
            flex: 1,
            display: visible ? "block" : "none",
            border: "5px solid #83807C",
            margin: "10px",
            height: "100%",
            minWidth: "600px",
        }}
    />
));

export default BlocklyEditor;

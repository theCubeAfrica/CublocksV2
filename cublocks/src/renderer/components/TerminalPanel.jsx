import React, { forwardRef } from "react";
import ReplTerminal from "./ReplTerminal";

/**
 * Wrapper that preserves your previous API:
 * - props: { visible, style, defaultPortPath, defaultBaud, height, isConnected }
 * - forwardRef still points to the outer container (if you need it)
 */
const TerminalPanel = forwardRef(
    (
        {
            visible,
            style,
            defaultPortPath,
            defaultBaud,
            height = 420,
            isConnected,
            ...rest
        },
        ref
    ) => {
        return (
            <div
                ref={ref}
                style={{
                    flex: 1,
                    backgroundColor: "#070606ff",
                    display: visible ? "block" : "none",
                    height: `${height}px`, // UPDATE: Use height prop for fixed height
                    width: "100%",
                    overflow: "hidden", // UPDATE: Prevent scrollbars outside terminal
                    ...style,
                }}
            >
                <div
                    style={{
                        height: "100%",
                        width: "100%",
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <ReplTerminal
                        defaultPortPath={defaultPortPath}
                        defaultBaud={defaultBaud}
                        height={height}
                        isConnected={isConnected} // UPDATE: Pass connection status to ReplTerminal
                        {...rest}
                    />
                </div>
            </div>
        );
    }
);

export default TerminalPanel;

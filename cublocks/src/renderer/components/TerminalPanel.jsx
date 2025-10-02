import React, { forwardRef } from "react";
import ReplTerminal from "./ReplTerminal";

/**
 * Wrapper that preserves your previous API:
 * - props: { visible, style, defaultPortPath, defaultBaud, height }
 * - forwardRef still points to the outer container (if you need it)
 */
const TerminalPanel = forwardRef(
    (
        { visible, style, defaultPortPath, defaultBaud, height = 420, ...rest },
        ref
    ) => {
        return (
            <div
                ref={ref}
                style={{
                    flex: 1,
                    backgroundColor: "#070606ff",
                    display: visible ? "block" : "none",
                    height: "100%",
                    width: "100%",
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
                        {...rest}
                    />
                </div>
            </div>
        );
    }
);

export default TerminalPanel;

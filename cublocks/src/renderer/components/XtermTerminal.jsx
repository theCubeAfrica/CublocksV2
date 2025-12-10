import React, { useEffect, useRef, useState } from "react";
import { getLogger } from "../../common/logger";

const xtermLog = getLogger('renderer:xtermterminal');
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "xterm-addon-fit";
import "@xterm/xterm/css/xterm.css";

function getIPC() {
    if (typeof window !== "undefined") {
        if (window.api?.ipc) return window.api.ipc;
        try {
            const { ipcRenderer } = window.require?.("electron") || {};
            if (ipcRenderer) {
                return {
                    send: ipcRenderer.send.bind(ipcRenderer),
                    invoke: ipcRenderer.invoke.bind(ipcRenderer),
                    on: (ch, fn) => ipcRenderer.on(ch, fn),
                    off: (ch, fn) => ipcRenderer.removeListener(ch, fn),
                };
            }
        } catch {}
    }
    return null;
}

const XtermTerminal = React.forwardRef(({ height = 300 }, ref) => {
    const terminalContainerRef = useRef(null);
    const terminalRef = useRef(null);
    const fitAddonRef = useRef(null);
    const [isReady, setIsReady] = useState(false);
    const ipc = getIPC();

    useEffect(() => {
        if (!terminalContainerRef.current || terminalRef.current) return;

        // Create terminal instance
        const terminal = new Terminal({
            cursorBlink: true,
            cursorStyle: "block",
            fontSize: 14,
            fontFamily: 'Menlo, Monaco, "Courier New", monospace',
            theme: {
                background: "#1e1e1e",
                foreground: "#d4d4d4",
                cursor: "#d4d4d4",
                black: "#000000",
                red: "#cd3131",
                green: "#0dbc79",
                yellow: "#e5e510",
                blue: "#2472c8",
                magenta: "#bc3fbc",
                cyan: "#11a8cd",
                white: "#e5e5e5",
                brightBlack: "#666666",
                brightRed: "#f14c4c",
                brightGreen: "#23d18b",
                brightYellow: "#f5f543",
                brightBlue: "#3b8eea",
                brightMagenta: "#d670d6",
                brightCyan: "#29b8db",
                brightWhite: "#e5e5e5",
            },
            scrollback: 1000,
            convertEol: true,
            rows: 20,
            cols: 80,
        });

        // Add fit addon
        const fitAddon = new FitAddon();
        terminal.loadAddon(fitAddon);

        // Open terminal in container
        try {
            terminal.open(terminalContainerRef.current);
            
            // Store refs
            terminalRef.current = terminal;
            fitAddonRef.current = fitAddon;
            
            // Fit terminal after a short delay
            requestAnimationFrame(() => {
                setTimeout(() => {
                    try {
                        fitAddon.fit();
                        setIsReady(true);
                    } catch (err) {
                        xtermLog.warn("Initial fit error:", err);
                        setIsReady(true);
                    }
                }, 100);
            });

            // Welcome message
            terminal.writeln("\x1b[1;32mMicroPython REPL Terminal\x1b[0m");
            terminal.writeln("Connect to your ESP32/Arduino board to begin.");
            terminal.write("\r\n>>> ");

            // Handle user input
            let currentLine = "";
            const dataHandler = terminal.onData((data) => {
                const code = data.charCodeAt(0);

                // Handle special keys
                if (code === 13) {
                    // Enter key
                    terminal.write("\r\n");
                    if (currentLine.trim() && ipc) {
                        ipc.send("serial_input", currentLine + "\r\n");
                    }
                    currentLine = "";
                } else if (code === 127) {
                    // Backspace
                    if (currentLine.length > 0) {
                        currentLine = currentLine.slice(0, -1);
                        terminal.write("\b \b");
                    }
                } else if (code === 3) {
                    // Ctrl+C
                    terminal.write("^C\r\n");
                    if (ipc) {
                        ipc.invoke("serial_stop").then(() => {
                            terminal.write(">>> ");
                        }).catch(() => {});
                    }
                    currentLine = "";
                } else if (code === 4) {
                    // Ctrl+D
                    terminal.write("^D\r\n");
                    if (ipc) {
                        ipc.invoke("serial_reset").then(() => {
                            terminal.write(">>> ");
                        }).catch(() => {});
                    }
                    currentLine = "";
                } else if (code >= 32) {
                    // Printable characters
                    currentLine += data;
                    terminal.write(data);
                }
            });

            // Listen for serial data from main process
            let onSerialData = null;
            if (ipc) {
                onSerialData = (_event, payload) => {
                    const chunk = payload?.data ?? "";
                    if (chunk && terminalRef.current) {
                        try {
                            terminalRef.current.write(chunk);
                        } catch (err) {
                            xtermLog.warn("Write error:", err);
                        }
                    }
                };
                ipc.on("serial_data", onSerialData);
            }

            // Cleanup
            return () => {
                setIsReady(false);
                if (dataHandler) {
                    dataHandler.dispose();
                }
                if (onSerialData && ipc) {
                    ipc.off("serial_data", onSerialData);
                }
                if (terminalRef.current) {
                    try {
                        terminalRef.current.dispose();
                    } catch (err) {
                        xtermLog.warn("Dispose error:", err);
                    }
                    terminalRef.current = null;
                }
                fitAddonRef.current = null;
            };
        } catch (err) {
            xtermLog.error("Terminal initialization error:", err);
        }
    }, [ipc]);

    // Handle resize when height changes
    useEffect(() => {
        if (!isReady || !fitAddonRef.current || !terminalRef.current) return;

        const resizeTimer = setTimeout(() => {
            try {
                if (terminalRef.current && fitAddonRef.current && terminalContainerRef.current) {
                    const container = terminalContainerRef.current;
                    if (container.offsetWidth > 0 && container.offsetHeight > 0) {
                        fitAddonRef.current.fit();
                    }
                }
            } catch (err) {
                xtermLog.warn("Terminal resize error:", err);
            }
        }, 200);

        return () => clearTimeout(resizeTimer);
    }, [height, isReady]);

    // Expose terminal instance via ref
    React.useImperativeHandle(ref, () => ({
        terminal: terminalRef.current,
        clear: () => {
            try {
                terminalRef.current?.clear();
            } catch (err) {
                xtermLog.warn("Clear error:", err);
            }
        },
        write: (data) => {
            try {
                terminalRef.current?.write(data);
            } catch (err) {
                xtermLog.warn("Write error:", err);
            }
        },
        writeln: (data) => {
            try {
                terminalRef.current?.writeln(data);
            } catch (err) {
                xtermLog.warn("Writeln error:", err);
            }
        },
    }));

    return (
        <div
            ref={terminalContainerRef}
            style={{
                width: "100%",
                height: "100%",
                backgroundColor: "#1e1e1e",
                padding: "8px",
                boxSizing: "border-box",
                position: "relative",
                overflow: "hidden",
                userSelect: "text",
                WebkitUserSelect: "text",
            }}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
        />
    );
});

XtermTerminal.displayName = "XtermTerminal";

export default XtermTerminal;

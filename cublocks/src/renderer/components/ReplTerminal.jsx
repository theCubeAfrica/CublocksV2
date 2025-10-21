import React, { useEffect, useRef, useState } from "react";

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

const ReplTerminal = ({
    isConnected, // from parent
    defaultPortPath, // for serial_run
    defaultBaud = 115200,
    height = 420,
    visible = true,
}) => {
    const terminalRef = useRef(null);
    const [output, setOutput] = useState(">>> ");
    const [inputValue, setInputValue] = useState("");
    const ipc = getIPC();

    // Keep latest isConnected value for status display
    const connectedRef = useRef(isConnected);
    useEffect(() => {
        connectedRef.current = isConnected;
    }, [isConnected]);

    // Handle input changes (local echo)
    const handleInputChange = (e) => {
        const newValue = e.target.value;
        // Extract input after the last prompt
        const promptIndex = newValue.lastIndexOf(">>> ");
        const currentInput =
            promptIndex !== -1 ? newValue.slice(promptIndex + 4) : newValue;
        setInputValue(currentInput);
        setOutput(newValue);
    };

    // Send command to serial_run
    const sendCommand = async (command) => {
        if (!command.trim()) return; // Ignore empty command
        console.log("Sending command:", { command, port: defaultPortPath });

        if (!ipc) {
            setOutput((prev) => prev + `[Error: No IPC available]\n>>> `);
        } else {
            try {
                const result = await ipc.invoke(
                    "serial_run",
                    defaultPortPath,
                    command
                );
                console.log("serial_run result:", result);
                if (!result.success) {
                    setOutput(
                        (prev) =>
                            prev +
                            `[Error: ${result.error}. Try reconnecting or checking the port.]\n>>> `
                    );
                }
            } catch (err) {
                console.error("serial_run failed:", err.message);
                setOutput(
                    (prev) =>
                        prev +
                        `[Error: ${err.message}. Try reconnecting or checking the port.]\n>>> `
                );
            }
        }
        setInputValue("");
    };

    // Handle key events
    const handleKeyDown = async (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            const command = inputValue.trim();
            setOutput((prev) => prev + "\n");
            if (command) {
                await sendCommand(command);
            } else {
                setOutput((prev) => prev + ">>> ");
            }
            setInputValue("");
        } else if (e.ctrlKey && e.key === "c") {
            e.preventDefault();
            if (ipc) {
                ipc.invoke("serial_stop").then((result) => {
                    console.log("serial_stop result:", result);
                    if (result.success) {
                        setOutput((prev) => prev + "\n[Interrupted]\n>>> ");
                    } else {
                        setOutput(
                            (prev) =>
                                prev +
                                `\n[Error: ${result.error}. Try reconnecting.]\n>>> `
                        );
                    }
                });
            } else {
                setOutput(
                    (prev) =>
                        prev + "\n[Error: No IPC available for stop]\n>>> "
                );
            }
            setInputValue("");
        } else if (e.ctrlKey && e.key === "d") {
            e.preventDefault();
            if (ipc) {
                ipc.invoke("serial_reset").then((result) => {
                    console.log("serial_reset result:", result);
                    if (result.success) {
                        setOutput((prev) => prev + "\n[Soft Reset]\n>>> ");
                    } else {
                        setOutput(
                            (prev) =>
                                prev +
                                `\n[Error: ${result.error}. Try reconnecting.]\n>>> `
                        );
                    }
                });
            } else {
                setOutput(
                    (prev) =>
                        prev + "\n[Error: No IPC available for reset]\n>>> "
                );
            }
            setInputValue("");
        }
    };

    // Handle serial data from IPC
    useEffect(() => {
        if (!ipc) return;

        const onSerial = (_e, payload) => {
            const chunk = payload?.data ?? "";
            if (chunk) {
                setOutput((prev) => prev + chunk);
                console.log("Received serial_data:", chunk);
                if (terminalRef.current) {
                    terminalRef.current.scrollTop =
                        terminalRef.current.scrollHeight;
                }
            }
        };
        ipc.on("serial_data", onSerial);

        return () => {
            ipc.off("serial_data", onSerial);
        };
    }, [ipc]);

    // Show connection status
    useEffect(() => {
        if (isConnected) {
            setOutput(
                (prev) =>
                    prev +
                    `\n[connected to ${
                        defaultPortPath || "unknown port"
                    }]\n>>> `
            );
        } else {
            setOutput((prev) => prev + `\n[disconnected]\n>>> `);
        }
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [isConnected, defaultPortPath]);

    // Auto-scroll on output change
    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [output]);

    return (
        <div
            style={{
                flex: 1,
                backgroundColor: "#070606",
                display: visible ? "block" : "none",
                height,
                width: "100%",
                overflow: "hidden",
                padding: 5,
                borderRadius: 8,
            }}
            onClick={() => terminalRef.current?.focus()}
        >
            <textarea
                ref={terminalRef}
                value={output}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                style={{
                    height: "100%",
                    width: "100%",
                    backgroundColor: "#070606",
                    color: "#ffffff",
                    fontFamily: "monospace",
                    fontSize: 14,
                    overflowY: "auto",
                    whiteSpace: "pre",
                    padding: 10,
                    border: "none",
                    outline: "none",
                    resize: "none",
                }}
                autoFocus
            />
        </div>
    );
};

export default ReplTerminal;

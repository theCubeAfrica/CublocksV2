import React, { useEffect, useRef, useState, useCallback } from "react";
import { ipcRenderer } from "electron";
import { XTerm } from "xterm-for-react";
import "xterm/css/xterm.css";

const DEFAULT_BAUD = 115200;

export default function ReplTerminal({
    defaultPortPath,
    defaultBaud = DEFAULT_BAUD,
    height = 420,
}) {
    const termRef = useRef(null);

    const [connected, setConnected] = useState(false);
    const [busy, setBusy] = useState(false);
    const [portPath, setPortPath] = useState(
        defaultPortPath ||
            (process.platform === "win32" ? "COM4" : "/dev/ttyUSB0")
    );
    const [baud, setBaud] = useState(defaultBaud);

    // simple input history
    const historyRef = useRef([]);
    const historyIdxRef = useRef(-1);
    const bufferLineRef = useRef("");

    const write = useCallback((text) => {
        const term = termRef.current?.terminal;
        if (term) term.write(text);
    }, []);

    // IPC stream from main → terminal
    useEffect(() => {
        const onRepl = (_e, text) => write(text);
        ipcRenderer.on("mp:repl-output", onRepl);
        return () => ipcRenderer.removeListener("mp:repl-output", onRepl);
    }, [write]);

    // Connect / Disconnect
    const handleConnect = async () => {
        try {
            setBusy(true);
            await ipcRenderer.invoke("mp:connect", portPath, Number(baud));
            setConnected(true);
            write(`\r\n[connected to ${portPath} @ ${baud}]\r\n`);
        } catch (e) {
            write(`\r\n[connect error: ${e?.message || e}]\r\n`);
        } finally {
            setBusy(false);
        }
    };

    const handleDisconnect = async () => {
        try {
            setBusy(true);
            await ipcRenderer.invoke("mp:disconnect");
            setConnected(false);
            write(`\r\n[disconnected]\r\n`);
        } catch (e) {
            write(`\r\n[disconnect error: ${e?.message || e}]\r\n`);
        } finally {
            setBusy(false);
        }
    };

    const handleStop = () => ipcRenderer.send("mp:stop"); // Ctrl+C
    const handleReset = () => ipcRenderer.send("mp:reset"); // Ctrl+D
    const handleClear = () => termRef.current?.terminal?.clear();

    // Send raw keystrokes to board
    const handleData = (data) => {
        // Ctrl+C / Ctrl+D shortcuts
        if (data === "\x03") return ipcRenderer.send("mp:stop");
        if (data === "\x04") return ipcRenderer.send("mp:reset");

        ipcRenderer.send("mp:send", data);
    };

    // Maintain a simple line buffer + history for ArrowUp/Down
    const onKey = ({ key, domEvent }) => {
        const ev = domEvent;

        // Enter: push buffer into history
        if (ev.key === "Enter") {
            const val = bufferLineRef.current.trim();
            if (val) {
                historyRef.current.push(val);
                historyIdxRef.current = historyRef.current.length;
            }
            bufferLineRef.current = "";
            return;
        }

        // Backspace: update local buffer
        if (ev.key === "Backspace") {
            if (bufferLineRef.current.length > 0) {
                bufferLineRef.current = bufferLineRef.current.slice(0, -1);
            }
            return;
        }

        // History nav
        if (ev.key === "ArrowUp") {
            if (historyRef.current.length > 0) {
                historyIdxRef.current = Math.max(0, historyIdxRef.current - 1);
                const cmd = historyRef.current[historyIdxRef.current] || "";
                ipcRenderer.send("mp:send", "\x15"); // Ctrl+U (kill line)
                ipcRenderer.send("mp:send", cmd);
                bufferLineRef.current = cmd;
            }
            return;
        }
        if (ev.key === "ArrowDown") {
            if (historyRef.current.length > 0) {
                historyIdxRef.current = Math.min(
                    historyRef.current.length,
                    historyIdxRef.current + 1
                );
                const cmd = historyRef.current[historyIdxRef.current] || "";
                ipcRenderer.send("mp:send", "\x15");
                ipcRenderer.send("mp:send", cmd);
                bufferLineRef.current = cmd;
            }
            return;
        }

        // Printable characters go into buffer
        if (key && key.length === 1 && !ev.ctrlKey && !ev.metaKey) {
            bufferLineRef.current += key;
        }
    };

    // Paste: send entire paste to board
    const onPaste = (text) => ipcRenderer.send("mp:send", text);

    // Fit/refresh on window resize
    useEffect(() => {
        const onResize = () => {
            const t = termRef.current?.terminal;
            if (t) t.refresh(0, t.rows - 1);
        };
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    return (
        <div className="w-full h-full flex flex-col">
            {/* Toolbar */}
            <div className="flex items-center gap-2 mb-2">
                <input
                    className="border rounded px-2 py-1 w-48"
                    placeholder={
                        process.platform === "win32" ? "COM3" : "/dev/ttyUSB0"
                    }
                    value={portPath}
                    onChange={(e) => setPortPath(e.target.value)}
                    disabled={connected || busy}
                />
                <input
                    className="border rounded px-2 py-1 w-28"
                    type="number"
                    min={1200}
                    step={1200}
                    value={baud}
                    onChange={(e) => setBaud(e.target.value)}
                    disabled={connected || busy}
                />
                {!connected ? (
                    <button
                        className="border rounded px-3 py-1"
                        onClick={handleConnect}
                        disabled={busy}
                    >
                        Connect
                    </button>
                ) : (
                    <button
                        className="border rounded px-3 py-1"
                        onClick={handleDisconnect}
                        disabled={busy}
                    >
                        Disconnect
                    </button>
                )}
                <button
                    className="border rounded px-3 py-1"
                    onClick={handleStop}
                    disabled={!connected}
                >
                    Stop (Ctrl+C)
                </button>
                <button
                    className="border rounded px-3 py-1"
                    onClick={handleReset}
                    disabled={!connected}
                >
                    Reset (Ctrl+D)
                </button>
                <button
                    className="border rounded px-3 py-1"
                    onClick={handleClear}
                >
                    Clear
                </button>
                {busy && <span className="text-yellow-600 ml-2">Working…</span>}
                {connected && (
                    <span className="text-green-700 ml-2">● Connected</span>
                )}
            </div>

            {/* Terminal */}
            <div className="border rounded overflow-hidden" style={{ height }}>
                <XTerm
                    ref={termRef}
                    onData={handleData}
                    onKey={onKey}
                    onPaste={onPaste}
                    options={{
                        cursorBlink: true,
                        fontSize: 14,
                        allowProposedApi: true,
                        convertEol: true,
                        theme: { background: "#000000", foreground: "#C8FACC" },
                    }}
                />
            </div>
        </div>
    );
}

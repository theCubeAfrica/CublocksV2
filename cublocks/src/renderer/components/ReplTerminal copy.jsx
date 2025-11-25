import React, { useEffect, useRef } from "react";
import { Terminal } from "xterm";
import { FitAddon } from "xterm-addon-fit";
import "xterm/css/xterm.css";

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
    isConnected, // <-- from parent (do NOT use in init deps)
    defaultPortPath, // just for info; do not re-init on change
    defaultBaud = 115200,
    height = 420,
    visible = true,
}) => {
    const wrapRef = useRef(null);
    const termRef = useRef(null);
    const fitRef = useRef(null);
    const ipc = getIPC();

    // keep latest values without re-initializing xterm
    const connectedRef = useRef(isConnected);
    useEffect(() => {
        connectedRef.current = isConnected;
    }, [isConnected]);

    const localEcho = (term, data) => {
        if (data === "\x7f" || data === "\b") return term.write("\b \b"); // backspace
        if (data === "\r") return term.write("\r\n$ "); // enter -> new prompt
        term.write(data);
    };

    // INIT ONCE — do not include props in this dependency array
    useEffect(() => {
        const term = new Terminal({
            cols: 80,
            rows: 24,
            fontSize: 14,
            cursorBlink: true,
            convertEol: true,
            scrollback: 4000,
            theme: {
                background: "#070606",
                foreground: "#ffffff",
                cursor: "#ffffff",
            },
        });
        const fit = new FitAddon();
        term.loadAddon(fit);
        termRef.current = term;
        fitRef.current = fit;

        term.open(wrapRef.current);
        fit.fit();
        term.focus();
        term.writeln("Terminal ready.");
        term.write("$ ");

        // Input -> local echo if disconnected, otherwise send via IPC
        const onDataSub = term.onData((data) => {
            const out = data === "\r" ? "\r\n" : data;
            if (!ipc) return localEcho(term, data);
            if (!connectedRef.current) return localEcho(term, data);
            ipc.send("serial_input", out); // device usually echoes
        });

        // Serial data -> write to term (no artificial prompt here)
        const onSerial = (_e, payload) => {
            const chunk = payload?.data ?? "";
            if (chunk) term.write(chunk);
        };
        if (ipc) ipc.on("serial_data", onSerial);

        // Fit on resize (does NOT clear content)
        const ro =
            "ResizeObserver" in window
                ? new ResizeObserver(() => fit.fit())
                : null;
        if (ro) ro.observe(wrapRef.current);
        const onWinResize = () => fit.fit();
        window.addEventListener("resize", onWinResize);

        return () => {
            if (ipc) ipc.off("serial_data", onSerial);
            window.removeEventListener("resize", onWinResize);
            ro?.disconnect();
            onDataSub.dispose();
            term.dispose();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // <-- IMPORTANT: empty deps => no re-init on prop/state changes

    // OPTIONAL: show a one-line status when connection toggles (does not re-init)
    useEffect(() => {
        if (!termRef.current) return;
        termRef.current.writeln(
            `\r\n[${isConnected ? "connected" : "disconnected"}]`
        );
        termRef.current.write("$ ");
    }, [isConnected]);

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
            onClick={() => termRef.current?.focus()}
        >
            <div
                ref={wrapRef}
                style={{
                    height: "100%",
                    width: "100%",
                    backgroundColor: "#070606",
                }}
            />
        </div>
    );
};

export default ReplTerminal;

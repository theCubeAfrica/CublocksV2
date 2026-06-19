import { useEffect, useRef, useState } from "react";

export default function useSerialManager({ currentFile, showToast, messages }) {
    const [terminalOutput, setTerminalOutput] = useState("");
    const [serialPort, setSerialPort] = useState(null);
    const [connectionStatus, setConnectionStatus] = useState("Disconnected");
    const [lastSerialChunk, setLastSerialChunk] = useState("");

    const terminalEndRef = useRef(null);
    const readerRef = useRef(null);

    useEffect(() => {
        terminalEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [terminalOutput]);

    const sendCtrl = async (char) => {
        if (!serialPort?.writable) return;

        let writer;

        try {
            writer = serialPort.writable.getWriter();
            await writer.write(new TextEncoder().encode(char));
        } catch (err) {
            console.error("sendCtrl failed:", err);
        } finally {
            if (writer) writer.releaseLock();
        }
    };

    const connectSerial = async () => {
        if (serialPort) {
            try {
                if (readerRef.current) {
                    await readerRef.current.cancel();
                }

                await serialPort.close();
            } catch (e) {
                console.error(e);
            }

            setSerialPort(null);
            setConnectionStatus("Disconnected");
            setTerminalOutput("");

            showToast(messages.toastDisconnected, 3000);
            return;
        }

        try {
            const port = await navigator.serial.requestPort();
            await port.open({ baudRate: 115200 });

            const reader = port.readable.getReader();
            const decoder = new TextDecoder();

            readerRef.current = reader;
            setSerialPort(port);
            setConnectionStatus("Connected");
            setTerminalOutput((prev) => prev + "Connected to ESP32!\n");

            showToast(messages.toastConnected, 3000);

            (async () => {
                try {
                    while (true) {
                        const { value, done } = await reader.read();

                        if (done) break;

                        if (value) {
                            const text = decoder.decode(value, {
                                stream: true,
                            });

                            setTerminalOutput((prev) => prev + text);
                            setLastSerialChunk(text);
                        }
                    }
                } catch (e) {
                    console.error(e);

                    setTerminalOutput((prev) => prev + "\n[Disconnected]\n");

                    showToast(messages.toastUnexpectedDisconnect, 3000);
                } finally {
                    readerRef.current = null;
                    setSerialPort(null);
                    setConnectionStatus("Disconnected");
                }
            })();
        } catch (err) {
            console.error(err);

            setConnectionStatus("Access denied");
            showToast(messages.toastAccessDenied, 3000);
        }
    };

    const sendTerminalCommand = async (command) => {
        if (!serialPort?.writable || !command.trim()) return;

        let writer;

        try {
            writer = serialPort.writable.getWriter();

            await writer.write(new TextEncoder().encode(command + "\r"));

            setTerminalOutput((prev) => prev + ">>> " + command + "\n");
        } catch (err) {
            console.error(err);
        } finally {
            if (writer) writer.releaseLock();
        }
    };

    const stopExecution = async () => {
        if (!serialPort) return;

        await sendCtrl("\x03");
        setConnectionStatus("Stopped");
        showToast(messages.toastStopped, 2000);

        setTimeout(() => {
            setConnectionStatus("Connected");
        }, 1500);
    };

    const softReset = async () => {
        if (!serialPort) return;

        await sendCtrl("\x04");
        setConnectionStatus("Soft reset");

        showToast(messages.toastReset, 2000);

        setTimeout(() => {
            setConnectionStatus("Connected");
        }, 1500);
    };

    const runCode = async () => {
        if (!serialPort) {
            showToast(messages.toastNotConnected, 3000);
            return;
        }

        setConnectionStatus("Running...");
        showToast(messages.toastRunning, 2000);

        await sendCtrl("\x03");
        await new Promise((r) => setTimeout(r, 300));
        await sendCtrl("\x01");

        const writer = serialPort.writable.getWriter();

        await writer.write(
            new TextEncoder().encode(currentFile.content + "\x04"),
        );

        writer.releaseLock();

        await sendCtrl("\x02");

        setConnectionStatus("Run complete");
        showToast(messages.toastRunComplete, 2000);

        setTimeout(() => {
            setConnectionStatus("Connected");
        }, 1500);
    };

    return {
        terminalOutput,
        terminalEndRef,
        serialPort,
        connectionStatus,
        setConnectionStatus,
        sendCtrl,
        connectSerial,
        sendTerminalCommand,
        stopExecution,
        softReset,
        runCode,
        lastSerialChunk,
    };
}

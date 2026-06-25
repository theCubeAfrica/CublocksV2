import React, { useEffect, useRef, useState } from "react";
import {
    defineMessages,
    FormattedMessage,
    injectIntl,
    intlShape,
} from "react-intl";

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

    // const connectSerial = async () => {
    //     if (serialPort) {
    //         try {
    //             if (readerRef.current) {
    //                 await readerRef.current.cancel();
    //             }

    //             await serialPort.close();
    //         } catch (e) {
    //             console.error(e);
    //         }

    //         setSerialPort(null);
    //         setConnectionStatus("Disconnected");
    //         setTerminalOutput("");

    //         showToast(messages.toastDisconnected, 3000);
    //         return;
    //     }

    //     try {
    //         const port = await navigator.serial.requestPort();
    //         await port.open({ baudRate: 115200 });

    //         const reader = port.readable.getReader();
    //         const decoder = new TextDecoder();

    //         readerRef.current = reader;
    //         setSerialPort(port);
    //         setConnectionStatus("Connected");
    //         setTerminalOutput((prev) => prev + "Connected to ESP32!\n");

    //         showToast(messages.toastConnected, 3000);

    //         (async () => {
    //             try {
    //                 while (true) {
    //                     const { value, done } = await reader.read();

    //                     if (done) break;

    //                     if (value) {
    //                         const text = decoder.decode(value, {
    //                             stream: true,
    //                         });

    //                         setTerminalOutput((prev) => prev + text);
    //                         setLastSerialChunk(text);
    //                     }
    //                 }
    //             } catch (e) {
    //                 console.error(e);

    //                 setTerminalOutput((prev) => prev + "\n[Disconnected]\n");

    //                 showToast(messages.toastUnexpectedDisconnect, 3000);
    //             } finally {
    //                 readerRef.current = null;
    //                 setSerialPort(null);
    //                 setConnectionStatus("Disconnected");
    //             }
    //         })();
    //     } catch (err) {
    //         console.error(err);

    //         setConnectionStatus("Access denied");
    //         showToast(messages.toastAccessDenied, 3000);
    //     }
    // };

    const connectSerial = async () => {
        if (serialPort) {
            // Disconnect
            try {
                if (readerRef.current) await readerRef.current.cancel();
                await serialPort.close();
                // showToast("Connected to ESP32!", 3000);
            } catch (e) {
                // showToast("Connected to ESP32!", 3000);
            }
            setSerialPort(null);
            setConnectionStatus("Disconnected");
            setTerminalOutput(""); // clear terminal
            // Disconnect
            showToast(
                <FormattedMessage {...messages.toastDisconnected} />,
                3000,
            );
            // showToast("Disconnected from Microcontroller", 3000);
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
            // showToast("Connected to Microcontroller", 3000);
            // Successful connect
            showToast(<FormattedMessage {...messages.toastConnected} />, 3000);

            // Live reading loop
            (async () => {
                try {
                    while (true) {
                        const { value, done } = await reader.read();
                        if (done) break;
                        if (value) {
                            const text = decoder.decode(value, {
                                stream: true,
                            });
                            // setTerminalOutput((prev) => prev + text);
                            setTerminalOutput((prev) => prev + text);

                            // if (text.includes("FILELIST_START")) {
                            //     const lines = text.split("\n");

                            //     const files = [];

                            //     let capture = false;

                            //     for (const line of lines) {
                            //         if (line.includes("FILELIST_START")) {
                            //             capture = true;
                            //             continue;
                            //         }

                            //         if (line.includes("FILELIST_END")) {
                            //             capture = false;
                            //             continue;
                            //         }

                            //         if (capture && line.trim()) {
                            //             files.push({
                            //                 name: line.trim(),
                            //                 source: "device",
                            //             });
                            //         }
                            //     }

                            //     setDeviceFiles(files);
                            // }

                            deviceResponseBuffer.current += text;

                            const regex = /JSON_FILES:(\[.*?\])/s;

                            const match =
                                deviceResponseBuffer.current.match(regex);

                            if (match) {
                                try {
                                    const fileNames = JSON.parse(match[1]);
                                    deviceFileBuffer.current += text;

                                    const files = fileNames.map((name) => ({
                                        name,
                                        source: "device",
                                    }));

                                    setDeviceFiles(files);

                                    deviceResponseBuffer.current = "";
                                } catch (err) {
                                    console.error(err);
                                }
                            }
                            deviceFileBuffer.current += text;

                            const fileMatch = deviceFileBuffer.current.match(
                                /JSON_FILE:(\{[\s\S]*?\})/,
                            );

                            if (fileMatch) {
                                try {
                                    const fileData = JSON.parse(fileMatch[1]);

                                    openOrUpdateTab(
                                        fileData.name,
                                        fileData.content,
                                        "device",
                                    );

                                    deviceFileBuffer.current = "";
                                } catch (err) {
                                    console.error("JSON_FILE parse error", err);
                                }
                            }
                        }
                    }
                } catch (e) {
                    setTerminalOutput((prev) => prev + "\n[Disconnected]\n");
                    // showToast(
                    //     "Microcontroller disconnected unexpectedly",
                    //     3000,
                    // );
                    // Unexpected disconnect in reader loop
                    showToast(
                        <FormattedMessage
                            {...messages.toastUnexpectedDisconnect}
                        />,
                        3000,
                    );
                } finally {
                    readerRef.current = null;
                    setSerialPort(null);
                    setConnectionStatus("Disconnected");
                }
            })();
        } catch (err) {
            setConnectionStatus("Access denied");
            // showToast("Access denied to Microcontroller", 3000);
            // Access denied
            showToast(
                <FormattedMessage {...messages.toastAccessDenied} />,
                3000,
            );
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

    // const runCode = async () => {
    //     if (!serialPort) {
    //         showToast(messages.toastNotConnected, 3000);
    //         return;
    //     }

    //     setConnectionStatus("Running...");
    //     showToast(messages.toastRunning, 2000);

    //     await sendCtrl("\x03");
    //     await new Promise((r) => setTimeout(r, 300));
    //     await sendCtrl("\x01");

    //     const writer = serialPort.writable.getWriter();

    //     await writer.write(
    //         new TextEncoder().encode(currentFile.content + "\x04"),
    //     );

    //     writer.releaseLock();

    //     await sendCtrl("\x02");

    //     setConnectionStatus("Run complete");
    //     showToast(messages.toastRunComplete, 2000);

    //     setTimeout(() => {
    //         setConnectionStatus("Connected");
    //     }, 1500);
    // };


      const runCode = async () => {
            if (!serialPort) {
                setConnectionStatus("Not connected");
                // showToast("Cannot run code: Microcontroller not connected", 3000);
                showToast(
                    <FormattedMessage {...messages.toastNotConnected} />,
                    3000,
                );
                return;
            }
            setConnectionStatus("Running...");
            // showToast("Running code on Microcontroller...", 2000);
            showToast(<FormattedMessage {...messages.toastRunning} />, 2000);
            await sendCtrl("\x03");
            await new Promise((r) => setTimeout(r, 300));
            await sendCtrl("\x01");
            const writer = serialPort.writable.getWriter();
            await writer.write(new TextEncoder().encode(currentFile.content + "\x04"));
            writer.releaseLock();
            await sendCtrl("\x02");
            setConnectionStatus("Run complete");
            // showToast("Code is running", 2000);
            showToast(<FormattedMessage {...messages.toastRunComplete} />, 2000);
            setTimeout(() => setConnectionStatus("Connected"), 2000);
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

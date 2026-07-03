import React, { useEffect, useRef, useState } from "react";
import { FormattedMessage } from "react-intl";
import serialService from "../../../services/serial";

export default function useSerialManager({ showToast, messages }) {
    const [terminalOutput, setTerminalOutput] = useState("");
    const [connectionStatus, setConnectionStatus] = useState("Disconnected");

    const terminalEndRef = useRef(null);

    useEffect(() => {
        terminalEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [terminalOutput]);

    useEffect(() => {
        const unsubOutput = serialService.onOutput((text) => {
            setTerminalOutput((prev) => prev + text);
        });

        const unsubStatus = serialService.onStatus((status) => {
            setConnectionStatus(status);
        });

        return () => {
            unsubOutput();
            unsubStatus();
        };
    }, []);

    const connectSerial = async () => {
        try {
            if (serialService.isConnected()) {
                await serialService.disconnect();
                setTerminalOutput("");

                showToast(
                    <FormattedMessage {...messages.toastDisconnected} />,
                    3000,
                );
                return;
            }

            await serialService.connect();

            setTerminalOutput((prev) => prev + "Connected to ESP32!\n");

            showToast(<FormattedMessage {...messages.toastConnected} />, 3000);
        } catch (err) {
            console.error(err);

            showToast(
                <FormattedMessage {...messages.toastAccessDenied} />,
                3000,
            );
        }
    };

    const sendTerminalCommand = async (command) => {
        if (!command.trim()) return;

        await serialService.sendCommand(command);

        setTerminalOutput((prev) => prev + ">>> " + command + "\n");
    };

    const stopExecution = async () => {
        await serialService.stopExecution();

        showToast(<FormattedMessage {...messages.toastStopped} />, 2000);
    };

    const softReset = async () => {
        await serialService.softReset();

        showToast(<FormattedMessage {...messages.toastReset} />, 2000);
    };

    return {
        terminalOutput,
        terminalEndRef,
        serialPort: serialService.getPort(),
        connectionStatus,
        setConnectionStatus,
        connectSerial,
        sendTerminalCommand,
        stopExecution,
        softReset,
    };
}

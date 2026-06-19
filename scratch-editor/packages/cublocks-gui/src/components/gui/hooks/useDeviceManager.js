import { useRef, useState, useCallback } from "react";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function useDeviceManager({
    serialPort,
    sendCtrl,
    setConnectionStatus,
    openOrUpdateTab,
    setOpenFiles,
    activeFile,
}) {
    const [deviceFiles, setDeviceFiles] = useState([]);

    const deviceResponseBuffer = useRef("");
    const deviceFileBuffer = useRef("");

    const listDeviceFiles = async () => {
        if (!serialPort) return;

        try {
            await sendCtrl("\x03");
            await sleep(200);

            const writer = serialPort.writable.getWriter();

            const command = `
import os, json
print("JSON_FILES:" + json.dumps(os.listdir()))
`;

            await writer.write(new TextEncoder().encode(command + "\r"));
            writer.releaseLock();
        } catch (err) {
            console.error(err);
        }
    };

    const openDeviceFile = async (fileName) => {
        if (!serialPort) return;

        try {
            await sendCtrl("\x03");
            await sleep(200);

            const writer = serialPort.writable.getWriter();

            const command = `
import json
print("JSON_FILE:" + json.dumps({
    "name":"${fileName}",
    "content":open("${fileName}").read()
}))
`;

            await writer.write(new TextEncoder().encode(command + "\r"));
            writer.releaseLock();
        } catch (err) {
            console.error(err);
        }
    };

    const handleIncomingSerialData = useCallback(
        (text) => {
            deviceResponseBuffer.current += text;

            const regex = /JSON_FILES:(\[.*?\])/s;
            const match = deviceResponseBuffer.current.match(regex);

            if (match) {
                try {
                    const fileNames = JSON.parse(match[1]);

                    setDeviceFiles(
                        fileNames.map((name) => ({
                            name,
                            source: "device",
                        })),
                    );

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

                    openOrUpdateTab(fileData.name, fileData.content, "device");

                    deviceFileBuffer.current = "";
                } catch (err) {
                    console.error(err);
                }
            }
        },
        [openOrUpdateTab],
    );

    const uploadFileToDevice = async (fileName, content) => {
        if (!serialPort) return false;

        try {
            setConnectionStatus(`Uploading ${fileName}...`);

            await sendCtrl("\x03");
            await sleep(500);

            await sendCtrl("\x01");
            await sleep(200);

            const writer = serialPort.writable.getWriter();

            await writer.write(
                new TextEncoder().encode(
                    `f=open('${fileName}','wb')\nw=f.write\n`,
                ),
            );

            const encoder = new TextEncoder();
            const data = encoder.encode(content);

            const chunkSize = 48;
            let uploaded = 0;

            for (let i = 0; i < data.length; i += chunkSize) {
                const chunk = data.slice(i, i + chunkSize);

                const cmd = `w(bytes(${JSON.stringify(Array.from(chunk))}))\n`;

                await writer.write(new TextEncoder().encode(cmd));

                uploaded += chunk.length;

                const progress = Math.round((uploaded / data.length) * 100);
                setConnectionStatus(`Uploading ${fileName}... ${progress}%`);
            }

            await writer.write(
                new TextEncoder().encode("f.close()\ndel f,w\n\x04"),
            );

            writer.releaseLock();

            await sendCtrl("\x02");
            await sleep(300);

            if (fileName === "main.py" || fileName === "boot.py") {
                await sendCtrl("\x04");
            }

            setConnectionStatus(`${fileName} uploaded`);

            setOpenFiles((files) =>
                files.map((f) =>
                    f.id === activeFile ? { ...f, dirty: false } : f,
                ),
            );

            return true;
        } catch (err) {
            console.error(err);
            setConnectionStatus("Upload failed");
            return false;
        }
    };

    return {
        deviceFiles,
        listDeviceFiles,
        openDeviceFile,
        uploadFileToDevice,
        handleIncomingSerialData,
    };
}

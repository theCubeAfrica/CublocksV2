import { useState } from "react";
import deviceFileSystem from "../../../services/device";

export default function useDeviceManager({
    setConnectionStatus,
    openOrUpdateTab,
}) {
    const [deviceFiles, setDeviceFiles] = useState([]);

    const listDeviceFiles = async () => {
        try {
            const files = await deviceFileSystem.list();
            setDeviceFiles(files);
        } catch (err) {
            console.error(err);
        }
    };

    const openDeviceFile = async (fileName) => {
        try {
            const content = await deviceFileSystem.readFile(fileName);
            openOrUpdateTab(fileName, content, "device");
        } catch (err) {
            console.error(err);
        }
    };

    const uploadFileToDevice = async (fileName, content) => {
        try {
            setConnectionStatus(`Uploading ${fileName}...`);

            const success = await deviceFileSystem.writeFile(fileName, content);

            setConnectionStatus(
                success ? `${fileName} uploaded` : "Upload failed",
            );

            return success;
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
    };
}

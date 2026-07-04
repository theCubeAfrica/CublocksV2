import { useState } from "react";
import deviceFileSystem from "../../../services/device";

const updateTree = (nodes, targetPath, children) => {
    return nodes.map((node) => {
        if (node.path === targetPath) {
            return {
                ...node,
                children,
            };
        }

        if (node.children) {
            return {
                ...node,
                children: updateTree(node.children, targetPath, children),
            };
        }

        return node;
    });
};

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

    const expandDeviceFolder = async (folderPath) => {
        try {
            const children = await deviceFileSystem.listFolder(folderPath);

            setDeviceFiles((prev) => updateTree(prev, folderPath, children));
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

    const buildRenamedPath = (oldPath, newName) => {
        const parts = oldPath.split("/");
        parts.pop();
        return parts.length ? `${parts.join("/")}/${newName}` : newName;
    };

    const renameDeviceNode = async (oldPath, newName) => {
        try {
            const newPath = buildRenamedPath(oldPath, newName);
            await deviceFileSystem.rename(oldPath, newPath);
            await listDeviceFiles();
        } catch (err) {
            console.error(err);
        }
    };

    const deleteDeviceNode = async (path) => {
        try {
            await deviceFileSystem.delete(path);
            await listDeviceFiles();
        } catch (err) {
            console.error(err);
        }
    };

    const createDeviceFolder = async (path) => {
        try {
            await deviceFileSystem.mkdir(path);
            await listDeviceFiles();
        } catch (err) {
            console.error(err);
        }
    };

    const createDeviceFile = async (path) => {
        try {
            await deviceFileSystem.writeFile(path, "");
            await listDeviceFiles();
        } catch (err) {
            console.error(err);
        }
    };

    return {
        deviceFiles,
        listDeviceFiles,
        openDeviceFile,
        renameDeviceNode,
        deleteDeviceNode,
        createDeviceFolder,
        createDeviceFile,
        uploadFileToDevice,
        expandDeviceFolder,
    };
}

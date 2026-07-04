import { useState, useCallback } from "react";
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

const getParentPath = (path) => {
    const parts = path.split("/");
    parts.pop();
    return parts.join("/");
};

export default function useDeviceManager({
    setConnectionStatus,
    openOrUpdateTab,
}) {
    const [deviceFiles, setDeviceFiles] = useState([]);
    const [expandedFolders, setExpandedFolders] = useState({});

    const toggleDeviceFolder = useCallback(
        async (folderPath) => {
            const isExpanded = expandedFolders[folderPath];

            if (isExpanded) {
                setExpandedFolders((prev) => ({
                    ...prev,
                    [folderPath]: false,
                }));
                return;
            }

            setExpandedFolders((prev) => ({
                ...prev,
                [folderPath]: true,
            }));

            try {
                const children = await deviceFileSystem.listFolder(folderPath);

                setDeviceFiles((prev) =>
                    updateTree(prev, folderPath, children),
                );
            } catch (err) {
                console.error(err);
            }
        },
        [expandedFolders],
    );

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

            const success = await deviceFileSystem.rename(oldPath, newPath);

            if (!success) return;

            const parentPath = getParentPath(newPath);

            if (parentPath) {
                await expandDeviceFolder(parentPath);
            } else {
                await listDeviceFiles();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const deleteDeviceNode = async (path) => {
        try {
            const success = await deviceFileSystem.delete(path);

            if (!success) return;

            const parentPath = getParentPath(path);

            if (parentPath) {
                await expandDeviceFolder(parentPath);
            } else {
                await listDeviceFiles();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const createDeviceFolder = async (path) => {
        try {
            const success = await deviceFileSystem.mkdir(path);

            if (!success) return;

            const parentPath = getParentPath(path);

            if (parentPath) {
                await expandDeviceFolder(parentPath);
            } else {
                await listDeviceFiles();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const createDeviceFile = async (path) => {
        try {
            const success = await deviceFileSystem.createFile(path);

            if (!success) return;

            const parentPath = getParentPath(path);

            if (parentPath) {
                await expandDeviceFolder(parentPath);
            } else {
                await listDeviceFiles();
            }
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
        expandedFolders,
        toggleDeviceFolder,
    };
}

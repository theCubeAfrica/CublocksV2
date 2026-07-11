import { useMemo, useState } from "react";

import { buildTree } from "./workspace-utils";

export default function useWorkspaceManager(openOrUpdateTab) {
    const [workspaceHandle, setWorkspaceHandle] = useState(null);
    const [workspaceFiles, setWorkspaceFiles] = useState([]);

    const scanWorkspace = async (dirHandle) => {
        const files = [];

        const scan = async (directoryHandle, currentPath = "") => {
            for await (const entry of directoryHandle.values()) {
                const path = currentPath
                    ? `${currentPath}/${entry.name}`
                    : entry.name;

                files.push({
                    name: entry.name,
                    path,
                    kind: entry.kind,
                    handle: entry,
                });

                if (entry.kind === "directory") {
                    await scan(entry, path);
                }
            }
        };

        await scan(dirHandle);

        return files;
    };

    const openWorkspace = async () => {
        try {
            const dirHandle = await window.showDirectoryPicker();

            setWorkspaceHandle(dirHandle);

            const files = await scanWorkspace(dirHandle);
            setWorkspaceFiles(files);
        } catch (err) {
            console.error(err);
        }
    };

    const refreshWorkspace = async () => {
        if (!workspaceHandle) return;

        const files = await scanWorkspace(workspaceHandle);
        setWorkspaceFiles(files);
    };

    const createFile = async (name) => {
        if (!workspaceHandle) return null;

        const handle = await workspaceHandle.getFileHandle(name, {
            create: true,
        });

        await refreshWorkspace();

        return {
            name,
            path: name,
            kind: "file",
            handle,
        };
    };

    const createFolder = async (name) => {
        if (!workspaceHandle) return;

        await workspaceHandle.getDirectoryHandle(name, {
            create: true,
        });

        await refreshWorkspace();
    };

    const getDirectoryHandleFromPath = async (path) => {
        if (!workspaceHandle) return null;

        const parts = path.split("/");
        let currentHandle = workspaceHandle;

        for (const part of parts) {
            currentHandle = await currentHandle.getDirectoryHandle(part);
        }

        return currentHandle;
    };

    const createFileInFolder = async (folder, fileName) => {
        if (!fileName?.trim()) return;

        try {
            const dirHandle = await getDirectoryHandleFromPath(folder.path);

            const fileHandle = await dirHandle.getFileHandle(fileName, {
                create: true,
            });

            await refreshWorkspace();

            openOrUpdateTab(
                `${folder.path}/${fileName}`,
                "",
                "workspace",
                fileHandle,
            );
        } catch (err) {
            console.error("Create file failed:", err);
        }
    };

    const createFolderInFolder = async (folder, folderName) => {
        if (!folderName?.trim()) return;

        try {
            const dirHandle = await getDirectoryHandleFromPath(folder.path);

            await dirHandle.getDirectoryHandle(folderName, {
                create: true,
            });

            await refreshWorkspace();
        } catch (err) {
            console.error("Create folder failed:", err);
        }
    };

    const createRootFile = async (fileName) => {
        if (!workspaceHandle || !fileName?.trim()) return;

        try {
            const fileHandle = await workspaceHandle.getFileHandle(fileName, {
                create: true,
            });

            await refreshWorkspace();

            openOrUpdateTab(fileName, "", "workspace", fileHandle);
            await refreshWorkspace();
        } catch (err) {
            console.error("Create root file failed:", err);
        }
    };

    const createRootFolder = async (folderName) => {
        if (!workspaceHandle || !folderName?.trim()) return;

        try {
            await workspaceHandle.getDirectoryHandle(folderName, {
                create: true,
            });

            await refreshWorkspace();
        } catch (err) {
            console.error("Create root folder failed:", err);
        }
    };

    const openWorkspaceFile = async (file) => {
        if (file.kind !== "file") return;

        try {
            const f = await file.handle.getFile();
            const content = await f.text();

            if (openOrUpdateTab) {
                openOrUpdateTab(file.path, content, "workspace", file.handle);
            }
        } catch (err) {
            console.error("Open file failed:", err);
        }
    };

    const renameFile = async (file, newName) => {
        if (!newName || newName === file.name) return;

        try {
            const parts = file.path.split("/");
            const oldName = parts.pop();
            const parentPath = parts.join("/");

            let parentHandle = workspaceHandle;

            if (parentPath) {
                parentHandle = await getDirectoryHandleFromPath(parentPath);
            }

            const oldFile = await file.handle.getFile();
            const content = await oldFile.text();

            const newHandle = await parentHandle.getFileHandle(newName, {
                create: true,
            });

            const writable = await newHandle.createWritable();
            await writable.write(content);
            await writable.close();

            await parentHandle.removeEntry(oldName);

            await refreshWorkspace();
        } catch (err) {
            console.error("Rename failed:", err);
        }
    };

    const deleteFile = async (file) => {
        const confirmDelete = window.confirm(`Delete ${file.name}?`);
        if (!confirmDelete) return;

        try {
            const parts = file.path.split("/");
            const fileName = parts.pop();
            const parentPath = parts.join("/");

            let parentHandle = workspaceHandle;

            if (parentPath) {
                parentHandle = await getDirectoryHandleFromPath(parentPath);
            }

            await parentHandle.removeEntry(fileName);

            await refreshWorkspace();
        } catch (err) {
            console.error("Delete failed:", err);
        }
    };

    const renameFolder = async (folder, newName) => {
        alert("Folder rename not implemented yet");
    };

    const renameNode = async (node, newName) => {
        if (node.kind === "file") {
            return renameFile(node, newName);
        }

        if (node.kind === "directory") {
            return renameFolder(node, newName);
        }
    };

    const deleteFolder = async (folder) => {
        const confirmDelete = window.confirm(`Delete folder ${folder.name}?`);

        if (!confirmDelete) return;

        try {
            const parts = folder.path.split("/");
            const folderName = parts.pop();
            const parentPath = parts.join("/");

            let parentHandle = workspaceHandle;

            if (parentPath) {
                parentHandle = await getDirectoryHandleFromPath(parentPath);
            }

            await parentHandle.removeEntry(folderName, {
                recursive: true,
            });

            await refreshWorkspace();
        } catch (err) {
            console.error("Delete folder failed:", err);
        }
    };

    const deleteNode = async (node) => {
        if (node.kind === "file") {
            return deleteFile(node);
        }

        if (node.kind === "directory") {
            return deleteFolder(node);
        }
    };

    const workspaceTree = useMemo(
        () => buildTree(workspaceFiles),
        [workspaceFiles],
    );

    return {
        workspaceFiles,
        workspaceTree,
        workspaceHandle,
        openWorkspace,
        refreshWorkspace,

        createFile,
        createFolder,

        createRootFile,
        createRootFolder,

        createFileInFolder,
        createFolderInFolder,

        openWorkspaceFile,

        renameNode,
        deleteNode,
    };
}

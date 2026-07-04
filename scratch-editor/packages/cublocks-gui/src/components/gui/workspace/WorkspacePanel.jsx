import React, { useState, useEffect, useCallback } from "react";
import TreeNode from "./TreeNode.jsx";
import styles from "./WorkspacePanel.css";
import DeviceTreeNode from "./DeviceTreeNode.jsx";

export default function WorkspacePanel({
    workspaceTree,
    openWorkspace,
    newFile,
    newFolder,
    saveCurrentFile,
    uploadCurrentTab,
    openWorkspaceFile,
    renameNode,
    deleteNode,
    deviceFiles,
    listDeviceFiles,
    openDeviceFile,
    createFileInFolder,
    createFolderInFolder,
    expandDeviceFolder,
    renameDeviceNode,
    deleteDeviceNode,
    createDeviceFolder,
    createDeviceFile,
    expandedFolders,
    toggleDeviceFolder,
}) {
    const [deviceHeight, setDeviceHeight] = useState(() => {
        const saved = localStorage.getItem("cublocks-device-height");
        return saved ? Number(saved) : 220;
    });

    const [isDragging, setIsDragging] = useState(false);

    const handleMouseDown = () => {
        setIsDragging(true);
        document.body.style.userSelect = "none";
    };

    const handleMouseMove = useCallback(
        (e) => {
            if (!isDragging) return;

            const panel = document.getElementById("workspace-panel");
            if (!panel) return;

            const rect = panel.getBoundingClientRect();
            const mouseY = e.clientY - rect.top;

            const newDeviceHeight = rect.height - mouseY;

            setDeviceHeight(Math.max(120, Math.min(400, newDeviceHeight)));
        },
        [isDragging],
    );

    const handleMouseUp = useCallback(() => {
        setIsDragging(false);
        document.body.style.userSelect = "";
    }, []);

    useEffect(() => {
        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, [handleMouseMove, handleMouseUp]);

    useEffect(() => {
        localStorage.setItem("cublocks-device-height", deviceHeight);
    }, [deviceHeight]);

    return (
        <div id="workspace-panel" className={styles.container}>
            <div className={styles.buttonRow}>
                <button className={styles.button} onClick={newFile}>
                    New
                </button>

                <button className={styles.button} onClick={newFolder}>
                    Folder
                </button>

                <button className={styles.button} onClick={saveCurrentFile}>
                    Save
                </button>

                <button className={styles.button} onClick={uploadCurrentTab}>
                    Upload
                </button>
            </div>

            <div className={styles.workspaceSection}>
                <div className={styles.sectionTitle}>Workspace</div>

                <button className={styles.button} onClick={openWorkspace}>
                    Open Workspace
                </button>

                {Object.entries(workspaceTree).map(([name, node]) => (
                    <TreeNode
                        key={name}
                        name={name}
                        node={node}
                        onOpen={openWorkspaceFile}
                        onRename={renameNode}
                        onDelete={deleteNode}
                        onCreateFile={createFileInFolder}
                        onCreateFolder={createFolderInFolder}
                    />
                ))}
            </div>

            <div
                className={styles.horizontalDivider}
                onMouseDown={handleMouseDown}
            />

            <div
                className={styles.deviceSection}
                style={{ height: `${deviceHeight}px` }}
            >
                <div className={styles.sectionTitle}>Micropython Device</div>

                <button className={styles.button} onClick={listDeviceFiles}>
                    Refresh Device
                </button>
                <button
                    className={styles.button}
                    onClick={() => {
                        const folderName = prompt("Folder name");
                        if (folderName) createDeviceFolder(folderName);
                    }}
                >
                    New Folder
                </button>

                <button
                    className={styles.button}
                    onClick={() => {
                        const fileName = prompt("File name");
                        if (fileName) createDeviceFile(fileName);
                    }}
                >
                    New File
                </button>
                {/* {deviceFiles.map((file) => (
                    <div
                        key={file.name}
                        className={styles.deviceFile}
                        onClick={() => openDeviceFile(file.name)}
                    >
                        📄 {file.name}
                    </div>
                ))} */}
                {deviceFiles.map((node) => (
                    <DeviceTreeNode
                        key={node.path}
                        node={node}
                        onOpen={openDeviceFile}
                        onRename={renameDeviceNode}
                        onDelete={deleteDeviceNode}
                        onCreateFile={createDeviceFile}
                        onCreateFolder={createDeviceFolder}
                        expandedFolders={expandedFolders}
                        toggleDeviceFolder={toggleDeviceFolder}
                    />
                ))}
            </div>
        </div>
    );
}

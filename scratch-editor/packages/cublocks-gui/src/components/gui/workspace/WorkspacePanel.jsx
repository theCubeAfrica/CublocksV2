import React from "react";
import TreeNode from "./TreeNode.jsx";
import styles from "./WorkspacePanel.css";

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
}) {
    return (
        <div className={styles.container}>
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

            <div className={styles.deviceSection}>
                <div className={styles.sectionTitle}>Micropython Device</div>

                <button className={styles.button} onClick={listDeviceFiles}>
                    Refresh Device
                </button>

                {deviceFiles.map((file) => (
                    <div
                        key={file.name}
                        className={styles.deviceFile}
                        onClick={() => openDeviceFile(file.name)}
                    >
                        📄 {file.name}
                    </div>
                ))}
            </div>
        </div>
    );
}

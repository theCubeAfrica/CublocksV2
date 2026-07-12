import React, { useState, useEffect, useCallback } from "react";
import TreeNode from "./TreeNode.jsx";
import styles from "./WorkspacePanel.css";
import DeviceTreeNode from "./DeviceTreeNode.jsx";

export default function WorkspacePanel({
    workspaceReady,
    deviceReady,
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
    renameDeviceNode,
    deleteDeviceNode,
    createDeviceFolder,
    createDeviceFile,
    expandedFolders,
    toggleDeviceFolder,
    createRootFile,
    createRootFolder,
}) {
    const [creatingDeviceNode, setCreatingDeviceNode] = useState(null);

    const [creatingWorkspaceNode, setCreatingWorkspaceNode] = useState(null);

    const [renamingWorkspacePath, setRenamingWorkspacePath] = useState(null);

    const [contextMenu, setContextMenu] = useState(null);

    const [renamingPath, setRenamingPath] = useState(null);

    const openDeviceContextMenu = (event, node) => {
        event.preventDefault();

        setContextMenu({
            x: event.clientX,
            y: event.clientY,
            node,
        });
    };

    const closeContextMenu = () => {
        setContextMenu(null);
    };

    useEffect(() => {
        const close = () => setContextMenu(null);
        window.addEventListener("click", close);
        return () => window.removeEventListener("click", close);
    }, []);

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
                {workspaceReady && (
                    <>
                        <button
                            className={styles.button}
                            onClick={() =>
                                setCreatingWorkspaceNode({
                                    parent: {
                                        path: "",
                                    },
                                    type: "file",
                                })
                            }
                        >
                            New File
                        </button>

                        <button
                            className={styles.button}
                            onClick={() =>
                                setCreatingWorkspaceNode({
                                    parent: {
                                        path: "",
                                    },
                                    type: "folder",
                                })
                            }
                        >
                            New Folder
                        </button>

                        <button
                            className={styles.button}
                            onClick={saveCurrentFile}
                        >
                            Save
                        </button>

                        <button
                            className={styles.button}
                            onClick={uploadCurrentTab}
                        >
                            Upload
                        </button>
                    </>
                )}
            </div>

            <div className={styles.workspaceSection}>
                <div className={styles.sectionTitle}>Workspace</div>

                <button className={styles.button} onClick={openWorkspace}>
                    Open Workspace
                </button>
                {workspaceReady &&
                    creatingWorkspaceNode &&
                    creatingWorkspaceNode.parent.path === "" && (
                        <div className={styles.file}>
                            <span className={styles.arrow}></span>
                            <span className={styles.icon}>
                                {creatingWorkspaceNode.type === "file"
                                    ? "📄"
                                    : "📁"}
                            </span>

                            <input
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        const name = e.target.value.trim();

                                        if (!name) {
                                            setCreatingWorkspaceNode(null);
                                            return;
                                        }

                                        if (
                                            creatingWorkspaceNode.type ===
                                            "file"
                                        ) {
                                            // createDeviceFile(name);
                                            createRootFile(name);
                                        } else {
                                            // createDeviceFolder(name);
                                            createRootFolder(name);
                                        }

                                        setCreatingWorkspaceNode(null);
                                    }

                                    if (e.key === "Escape") {
                                        setCreatingWorkspaceNode(null);
                                    }
                                }}
                            />
                        </div>
                    )}

                {workspaceReady ? (
                    Object.entries(workspaceTree).map(([name, node]) => (
                        <TreeNode
                            key={name}
                            name={name}
                            node={node}
                            onOpen={openWorkspaceFile}
                            onRename={renameNode}
                            onDelete={deleteNode}
                            onCreateFile={createFileInFolder}
                            onCreateFolder={createFolderInFolder}
                            creatingWorkspaceNode={creatingWorkspaceNode}
                            setCreatingWorkspaceNode={setCreatingWorkspaceNode}
                            renamingWorkspacePath={renamingWorkspacePath}
                            setRenamingWorkspacePath={setRenamingWorkspacePath}
                        />
                    ))
                ) : (
                    <div
                        style={{
                            padding: "12px",
                            color: "#888",
                            textAlign: "center",
                        }}
                    >
                        Open a folder to start a workspace.
                    </div>
                )}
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

                {deviceReady && (
                    <>
                        <button
                            className={styles.button}
                            onClick={listDeviceFiles}
                        >
                            Refresh Device
                        </button>

                        <button
                            className={styles.button}
                            onClick={() =>
                                setCreatingDeviceNode({
                                    parentPath: "",
                                    type: "folder",
                                })
                            }
                        >
                            New Folder
                        </button>

                        <button
                            className={styles.button}
                            onClick={() =>
                                setCreatingDeviceNode({
                                    parentPath: "",
                                    type: "file",
                                })
                            }
                        >
                            New File
                        </button>
                    </>
                )}
                {deviceReady &&
                    creatingDeviceNode &&
                    creatingDeviceNode.parentPath === "" && (
                        <div className={styles.file}>
                            <span className={styles.arrow}></span>
                            <span className={styles.icon}>
                                {creatingDeviceNode.type === "file"
                                    ? "📄"
                                    : "📁"}
                            </span>

                            <input
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        const name = e.target.value.trim();

                                        if (!name) {
                                            setCreatingDeviceNode(null);
                                            return;
                                        }

                                        if (
                                            creatingDeviceNode.type === "file"
                                        ) {
                                            createDeviceFile(name);
                                        } else {
                                            createDeviceFolder(name);
                                        }

                                        setCreatingDeviceNode(null);
                                    }

                                    if (e.key === "Escape") {
                                        setCreatingDeviceNode(null);
                                    }
                                }}
                            />
                        </div>
                    )}

                {deviceReady ? (
                    deviceFiles.map((node) => (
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
                            onContextMenu={openDeviceContextMenu}
                            renamingPath={renamingPath}
                            setRenamingPath={setRenamingPath}
                            creatingDeviceNode={creatingDeviceNode}
                            setCreatingDeviceNode={setCreatingDeviceNode}
                        />
                    ))
                ) : (
                    <div
                        style={{
                            padding: "12px",
                            color: "#888",
                            textAlign: "center",
                        }}
                    >
                        No device connected
                    </div>
                )}

                {contextMenu && (
                    <div
                        style={{
                            position: "fixed",
                            left: Math.min(
                                contextMenu.x,
                                window.innerWidth - 160,
                            ),
                            top: Math.min(
                                contextMenu.y,
                                window.innerHeight - 220,
                            ),
                            background: "#1e1e1e",
                            border: "1px solid #444",
                            borderRadius: "6px",
                            padding: "4px 0",
                            zIndex: 9999,
                            minWidth: "140px",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
                        }}
                    >
                        {contextMenu.node.type === "file" && (
                            <div
                                className={styles.menuItem}
                                onClick={() => {
                                    openDeviceFile(contextMenu.node.path);
                                    closeContextMenu();
                                }}
                            >
                                Open
                            </div>
                        )}

                        <div
                            className={styles.menuItem}
                            onClick={() => {
                                setRenamingPath(contextMenu.node.path);
                                closeContextMenu();
                            }}
                        >
                            Rename
                        </div>

                        <div
                            className={styles.menuItem}
                            onClick={() => {
                                if (
                                    window.confirm(
                                        `Delete ${contextMenu.node.name}?`,
                                    )
                                ) {
                                    deleteDeviceNode(contextMenu.node.path);
                                }

                                closeContextMenu();
                            }}
                        >
                            Delete
                        </div>

                        {contextMenu.node.type === "folder" && (
                            <>
                                <div
                                    className={styles.menuItem}
                                    onClick={() => {
                                        setCreatingDeviceNode({
                                            parentPath: contextMenu.node.path,
                                            type: "file",
                                        });
                                        closeContextMenu();
                                    }}
                                >
                                    New File
                                </div>

                                <div
                                    className={styles.menuItem}
                                    onClick={() => {
                                        setCreatingDeviceNode({
                                            parentPath: contextMenu.node.path,
                                            type: "folder",
                                        });
                                        closeContextMenu();
                                    }}
                                >
                                    New Folder
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

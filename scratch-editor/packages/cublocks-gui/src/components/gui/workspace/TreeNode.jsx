import React, { useState } from "react";
import styles from "./TreeNode.css";
import ContextMenu from "./ContextMenu.jsx";

const getFileIcon = (name, isFolder = false) => {
    if (isFolder) return "📁";

    const ext = name.split(".").pop().toLowerCase();

    switch (ext) {
        case "py":
            return "🐍";
        case "json":
            return "⚙️";
        case "txt":
            return "📄";
        case "js":
        case "jsx":
            return "🟨";
        case "css":
            return "🎨";
        case "html":
            return "🌐";
        case "md":
            return "📝";
        default:
            return "📄";
    }
};

export default function TreeNode({
    name,
    node,
    onOpen,
    onRename,
    onDelete,
    onCreateFile,
    onCreateFolder,
    creatingWorkspaceNode,
    setCreatingWorkspaceNode,
}) {
    const [expanded, setExpanded] = useState(true);
    const [menu, setMenu] = useState({
        visible: false,
        x: 0,
        y: 0,
    });

    const [isRenaming, setIsRenaming] = useState(false);
    const [renameValue, setRenameValue] = useState(name);

    const [newNodeName, setNewNodeName] = useState("");

    const isFile = node.kind === "file";

    const isCreatingHere =
        creatingWorkspaceNode &&
        creatingWorkspaceNode.parent.path === node.path;

    const openContextMenu = (e) => {
        e.preventDefault();
        setMenu({
            visible: true,
            x: e.clientX,
            y: e.clientY,
        });
    };

    const closeMenu = () => {
        setMenu({
            visible: false,
            x: 0,
            y: 0,
        });
    };

    const startRename = () => {
        setRenameValue(name);
        setIsRenaming(true);
    };

    const cancelRename = () => {
        setRenameValue(name);
        setIsRenaming(false);
    };

    const handleRename = () => {
        if (!renameValue.trim()) {
            cancelRename();
            return;
        }

        const newName = renameValue.trim();

        setIsRenaming(false); // close BEFORE async
        onRename(node, newName);
    };

    if (isFile) {
        return (
            <>
                <div
                    className={styles.file}
                    onClick={() => {
                        if (!isRenaming) onOpen(node);
                    }}
                    onContextMenu={openContextMenu}
                >
                    <>
                        <span className={styles.arrow}></span>

                        <span className={styles.icon}>{getFileIcon(name)}</span>

                        <span className={styles.name}>
                            {isRenaming ? (
                                <input
                                    autoFocus
                                    value={renameValue}
                                    onChange={(e) =>
                                        setRenameValue(e.target.value)
                                    }
                                    onBlur={cancelRename}
                                    onClick={(e) => e.stopPropagation()}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") handleRename();
                                        if (e.key === "Escape") cancelRename();
                                    }}
                                />
                            ) : (
                                name
                            )}
                        </span>
                    </>
                </div>

                <ContextMenu
                    visible={menu.visible}
                    x={menu.x}
                    y={menu.y}
                    type="file"
                    onOpen={() => onOpen(node)}
                    onRename={startRename}
                    onDelete={() => onDelete(node)}
                    onClose={closeMenu}
                />
            </>
        );
    }

    return (
        <>
            <div>
                <div
                    className={styles.folder}
                    onClick={() => {
                        if (!isRenaming) {
                            setExpanded(!expanded);
                        }
                    }}
                    onContextMenu={openContextMenu}
                >
                    <>
                        <span
                            className={`${styles.arrow} ${expanded ? styles.arrowOpen : ""}`}
                        >
                            ▶
                        </span>

                        <span className={styles.icon}>
                            {expanded ? "📂" : "📁"}
                        </span>

                        <span className={styles.name}>
                            {isRenaming ? (
                                <input
                                    autoFocus
                                    value={renameValue}
                                    onChange={(e) =>
                                        setRenameValue(e.target.value)
                                    }
                                    onBlur={cancelRename}
                                    onClick={(e) => e.stopPropagation()}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") handleRename();
                                        if (e.key === "Escape") cancelRename();
                                    }}
                                />
                            ) : (
                                name
                            )}
                        </span>
                    </>
                </div>

                {expanded && (
                    <div className={styles.children}>
                        {Object.entries(node.children).map(
                            ([childName, childNode]) => (
                                <TreeNode
                                    key={childName}
                                    name={childName}
                                    node={childNode}
                                    onOpen={onOpen}
                                    onRename={onRename}
                                    onDelete={onDelete}
                                    onCreateFile={onCreateFile}
                                    onCreateFolder={onCreateFolder}
                                    creatingWorkspaceNode={
                                        creatingWorkspaceNode
                                    }
                                    setCreatingWorkspaceNode={
                                        setCreatingWorkspaceNode
                                    }
                                />
                            ),
                        )}
                        {isCreatingHere && (
                            <div className={styles.file}>
                                <span className={styles.arrow}></span>

                                <span className={styles.icon}>
                                    {creatingWorkspaceNode.type === "file"
                                        ? "📄"
                                        : "📁"}
                                </span>

                                <input
                                    autoFocus
                                    value={newNodeName}
                                    onChange={(e) =>
                                        setNewNodeName(e.target.value)
                                    }
                                    onBlur={() =>
                                        setCreatingWorkspaceNode(null)
                                    }
                                    onKeyDown={async (e) => {
                                         const key = e.key;
                                        if (key === "Enter") {
                                            if (
                                                creatingWorkspaceNode.type ===
                                                "file"
                                            ) {
                                                await onCreateFile(
                                                    node,
                                                    newNodeName,
                                                );
                                            } else {
                                                await onCreateFolder(
                                                    node,
                                                    newNodeName,
                                                );
                                            }

                                            setNewNodeName("");
                                            setCreatingWorkspaceNode(null);
                                        }

                                        if (key === "Escape") {
                                            setCreatingWorkspaceNode(null);
                                        }
                                    }}
                                />
                            </div>
                        )}
                    </div>
                )}
            </div>

            <ContextMenu
                visible={menu.visible}
                x={menu.x}
                y={menu.y}
                type="folder"
                onNewFile={() =>
                    setCreatingWorkspaceNode({
                        parent: node,
                        type: "file",
                    })
                }
                onNewFolder={() =>
                    setCreatingWorkspaceNode({
                        parent: node,
                        type: "folder",
                    })
                }
                onRename={startRename}
                onDelete={() => onDelete(node)}
                onClose={closeMenu}
            />
        </>
    );
}

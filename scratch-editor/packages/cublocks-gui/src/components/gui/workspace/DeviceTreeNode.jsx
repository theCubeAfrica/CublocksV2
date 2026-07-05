import React from "react";
import styles from "./TreeNode.css";

export default function DeviceTreeNode({
    node,
    onOpen,
    onRename,
    onDelete,
    onCreateFile,
    onCreateFolder,
    expandedFolders,
    toggleDeviceFolder,
    onContextMenu,
}) {
    const isFolder = node.type === "folder";
    const expanded = !!expandedFolders[node.path];

    const handleClick = async () => {
        if (!isFolder) {
            onOpen(node.path);
            return;
        }

        await toggleDeviceFolder(node.path);
    };

    return (
        <div>
            <div
                className={isFolder ? styles.folder : styles.file}
                onClick={handleClick}
                onContextMenu={(e) => onContextMenu(e, node)}
            >
                <span className={styles.arrow}>
                    {isFolder ? (expanded ? "▼" : "▶") : ""}
                </span>

                <span className={styles.icon}>
                    {isFolder ? (expanded ? "📂" : "📁") : "📄"}
                </span>

                <span className={styles.name}>{node.name}</span>
            </div>

            {expanded && node.children?.length > 0 && (
                <div className={styles.children}>
                    {node.children.map((child) => (
                        <DeviceTreeNode
                            key={child.path}
                            node={child}
                            onOpen={onOpen}
                            onRename={onRename}
                            onDelete={onDelete}
                            onCreateFile={onCreateFile}
                            onCreateFolder={onCreateFolder}
                            expandedFolders={expandedFolders}
                            toggleDeviceFolder={toggleDeviceFolder}
                            onContextMenu={onContextMenu}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

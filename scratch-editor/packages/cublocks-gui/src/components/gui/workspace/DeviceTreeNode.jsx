import React from "react";
import styles from "./TreeNode.css";

export default function DeviceTreeNode({
    node,
    onOpen,
    onExpand,
    onRename,
    onDelete,
    onCreateFile,
    onCreateFolder,
    expandedFolders,
    toggleDeviceFolder,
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

    const handleContextMenu = (e) => {
        e.preventDefault();

        if (node.type === "file") {
            const action = prompt(
                `Action for ${node.name}: open / rename / delete`,
            );

            if (action === "open") {
                onOpen(node.path);
            }

            if (action === "rename") {
                const newName = prompt("New name", node.name);
                if (newName) {
                    onRename(node.path, newName);
                }
            }

            if (action === "delete") {
                if (window.confirm(`Delete ${node.name}?`)) {
                    onDelete(node.path);
                }
            }
        } else {
            const action = prompt(
                `Action for ${node.name}: rename / delete / newfile / newfolder`,
            );

            if (action === "rename") {
                const newName = prompt("New folder name", node.name);
                if (newName) {
                    onRename(node.path, newName);
                }
            }

            if (action === "delete") {
                if (window.confirm(`Delete folder ${node.name}?`)) {
                    onDelete(node.path);
                }
            }

            if (action === "newfile") {
                const fileName = prompt("File name");
                if (fileName) {
                    onCreateFile(node.path + "/" + fileName);
                }
            }

            if (action === "newfolder") {
                const folderName = prompt("Folder name");
                if (folderName) {
                    onCreateFolder(node.path + "/" + folderName);
                }
            }
        }
    };

    return (
        <div>
            <div
                className={isFolder ? styles.folder : styles.file}
                onClick={handleClick}
                onContextMenu={handleContextMenu}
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
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

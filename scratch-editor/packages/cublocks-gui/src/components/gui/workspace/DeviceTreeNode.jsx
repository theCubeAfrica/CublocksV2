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
    renamingPath,
    setRenamingPath,
    creatingDeviceNode,
    setCreatingDeviceNode,
}) {
    const [newNodeName, setNewNodeName] = React.useState("");

    const isCreatingHere =
        creatingDeviceNode && creatingDeviceNode.parentPath === node.path;

    const handleCreate = async () => {
        if (!creatingDeviceNode) return;

        const name = newNodeName.trim();
        if (!name) {
            setCreatingDeviceNode(null);
            return;
        }

        const fullPath = creatingDeviceNode.parentPath
            ? `${creatingDeviceNode.parentPath}/${name}`
            : name;

        if (creatingDeviceNode.type === "file") {
            await onCreateFile(fullPath);
        } else {
            await onCreateFolder(fullPath);
        }

        setNewNodeName("");
        setCreatingDeviceNode(null);
    };

    const isFolder = node.type === "folder";
    const expanded = !!expandedFolders[node.path];

    const [tempName, setTempName] = React.useState(node.name);

    const isEditing = renamingPath === node.path;

    React.useEffect(() => {
        setTempName(node.name);
    }, [node.name]);

    const handleClick = async () => {
        if (!isFolder) {
            if (!isEditing) onOpen(node.path);
            return;
        }

        if (!isEditing) {
            await toggleDeviceFolder(node.path);
        }
    };

    const cancelRename = () => {
        setTempName(node.name);
        setRenamingPath(null);
    };

    const handleRename = () => {
        const newName = tempName.trim();

        if (!newName || newName === node.name) {
            cancelRename();
            return;
        }

        onRename(node.path, newName);
        setRenamingPath(null);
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

                <span className={styles.name}>
                    {isEditing ? (
                        <input
                            autoFocus
                            value={tempName}
                            onChange={(e) => setTempName(e.target.value)}
                            onBlur={cancelRename}
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleRename();
                                if (e.key === "Escape") cancelRename();
                            }}
                        />
                    ) : (
                        node.name
                    )}
                </span>
            </div>

            {expanded && (
                <div className={styles.children}>
                    {node.children?.map((child) => (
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
                            renamingPath={renamingPath}
                            setRenamingPath={setRenamingPath}
                            creatingDeviceNode={creatingDeviceNode}
                            setCreatingDeviceNode={setCreatingDeviceNode}
                        />
                    ))}

                    {isCreatingHere && (
                        <div className={styles.file}>
                            <span className={styles.arrow}></span>
                            <span className={styles.icon}>
                                {creatingDeviceNode.type === "file"
                                    ? "📄"
                                    : "📁"}
                            </span>

                            <input
                                autoFocus
                                value={newNodeName}
                                onChange={(e) => setNewNodeName(e.target.value)}
                                onBlur={() => setCreatingDeviceNode(null)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") handleCreate();
                                    if (e.key === "Escape")
                                        setCreatingDeviceNode(null);
                                }}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

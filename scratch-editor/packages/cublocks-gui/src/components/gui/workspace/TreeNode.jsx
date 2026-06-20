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
}) {
    const [expanded, setExpanded] = useState(true);

    const [menu, setMenu] = useState({
        visible: false,
        x: 0,
        y: 0,
    });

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

    const isFile = node.kind === "file";

    if (isFile) {
        return (
            <>
                <div
                    className={styles.file}
                    onClick={() => onOpen(node)}
                    onContextMenu={openContextMenu}
                >
                    {getFileIcon(name)} {name}
                </div>

                <ContextMenu
                    visible={menu.visible}
                    x={menu.x}
                    y={menu.y}
                    type="file"
                    onOpen={() => onOpen(node)}
                    onRename={() => onRename(node)}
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
                    onClick={() => setExpanded(!expanded)}
                    onContextMenu={openContextMenu}
                >
                    {expanded ? "📂" : getFileIcon(name, true)} {name}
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
                                />
                            ),
                        )}
                    </div>
                )}
            </div>

            <ContextMenu
                visible={menu.visible}
                x={menu.x}
                y={menu.y}
                type="folder"
                onNewFile={() => {
                    console.log("TREE NODE -> NEW FILE", node);
                    onCreateFile?.(node);
                }}
                onNewFolder={() => {
                    console.log("TREE NODE -> NEW FOLDER", node);
                    onCreateFolder?.(node);
                }}
                onRename={() => onRename(node)}
                onDelete={() => onDelete(node)}
                onClose={closeMenu}
            />
        </>
    );
}

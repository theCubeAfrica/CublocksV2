import React, { useState } from "react";
import styles from "./TreeNode.css";

export default function TreeNode({ name, node, onOpen, onRename, onDelete }) {
    const [expanded, setExpanded] = useState(true);

    const isFile = node.kind === "file";

    if (isFile) {
        return (
            <div
                className={styles.file}
                onClick={() => onOpen(node)}
                onContextMenu={(e) => {
                    e.preventDefault();

                    const action = window.prompt(`${name}\n\nrename | delete`);

                    if (action === "rename") onRename(node);
                    if (action === "delete") onDelete(node);
                }}
            >
                📄 {name}
            </div>
        );
    }

    return (
        <div>
            <div
                className={styles.folder}
                onClick={() => setExpanded(!expanded)}
            >
                {expanded ? "📂" : "📁"} {name}
            </div>

            {expanded && (
                <div className={styles.children}>
                    {Object.entries(node).map(([childName, childNode]) => (
                        <TreeNode
                            key={childName}
                            name={childName}
                            node={childNode}
                            onOpen={onOpen}
                            onRename={onRename}
                            onDelete={onDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

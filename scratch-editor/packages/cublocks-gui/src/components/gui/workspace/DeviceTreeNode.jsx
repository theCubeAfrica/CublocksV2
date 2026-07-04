import React, { useState } from "react";
import styles from "./TreeNode.css";

export default function DeviceTreeNode({ node, onOpen, onExpand }) {
    const [expanded, setExpanded] = useState(false);
    const [loading, setLoading] = useState(false);

    const isFolder = node.type === "folder";

    const handleClick = async () => {
        if (!isFolder) {
            onOpen(node.path);
            return;
        }

        if (!expanded && node.children === undefined) {
            setLoading(true);

            try {
                await onExpand(node.path);
            } finally {
                setLoading(false);
            }
        }

        setExpanded(!expanded);
    };

    return (
        <div>
            <div
                className={isFolder ? styles.folder : styles.file}
                onClick={handleClick}
            >
                <span className={styles.arrow}>
                    {isFolder ? (expanded ? "▼" : "▶") : ""}
                </span>

                <span className={styles.icon}>
                    {isFolder ? (expanded ? "📂" : "📁") : "📄"}
                </span>

                <span className={styles.name}>
                    {node.name}
                    {loading ? " ..." : ""}
                </span>
            </div>

            {expanded && node.children?.length > 0 && (
                <div className={styles.children}>
                    {node.children.map((child) => (
                        <DeviceTreeNode
                            key={child.path}
                            node={child}
                            onOpen={onOpen}
                            onExpand={onExpand}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

import React from "react";
import styles from "./ContextMenu.css";

export default function ContextMenu({
    visible,
    x,
    y,
    onRename,
    onDelete,
    onClose,
}) {
    if (!visible) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div
                className={styles.menu}
                style={{
                    top: y,
                    left: x,
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    className={styles.item}
                    onClick={() => {
                        onRename();
                        onClose();
                    }}
                >
                    Rename
                </div>

                <div
                    className={styles.deleteItem}
                    onClick={() => {
                        onDelete();
                        onClose();
                    }}
                >
                    Delete
                </div>
            </div>
        </div>
    );
}

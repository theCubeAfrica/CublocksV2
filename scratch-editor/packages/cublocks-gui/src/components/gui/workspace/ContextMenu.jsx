import React from "react";
import styles from "./ContextMenu.css";

export default function ContextMenu({
    visible,
    x,
    y,
    type = "file",
    onOpen,
    onNewFile,
    onNewFolder,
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
                {type === "file" && (
                    <div
                        className={styles.item}
                        onClick={() => {
                            onOpen?.();
                            onClose();
                        }}
                    >
                        Open
                    </div>
                )}

                {type === "folder" && (
                    <>
                        <div
                            className={styles.item}
                            onClick={() => {
                                onNewFile?.();
                                onClose();
                            }}
                        >
                            New File
                        </div>

                        <div
                            className={styles.item}
                            onClick={() => {
                                onNewFolder?.();
                                onClose();
                            }}
                        >
                            New Folder
                        </div>
                    </>
                )}

                <div
                    className={styles.item}
                    onClick={() => {
                        onRename?.();
                        onClose();
                    }}
                >
                    Rename
                </div>

                <div
                    className={styles.deleteItem}
                    onClick={() => {
                        onDelete?.();
                        onClose();
                    }}
                >
                    Delete
                </div>
            </div>
        </div>
    );
}

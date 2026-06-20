import React from "react";
import classNames from "classnames";

import WorkspacePanel from "../gui/workspace/WorkspacePanel.jsx";
import AceTab from "../AceTab/AceTab.jsx";

import styles from "./PythonEditorPanel.css";

export default function PythonEditorPanel({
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

    openFiles,
    activeFile,
    setActiveFile,
    closeTab,
    currentFile,
    handleAceCodeChange,
    createFileInFolder,
    createFolderInFolder,
}) {
    return (
        <div className={styles.container}>
            <WorkspacePanel
                workspaceTree={workspaceTree}
                openWorkspace={openWorkspace}
                newFile={newFile}
                newFolder={newFolder}
                saveCurrentFile={saveCurrentFile}
                uploadCurrentTab={uploadCurrentTab}
                openWorkspaceFile={openWorkspaceFile}
                renameNode={renameNode}
                deleteNode={deleteNode}
                deviceFiles={deviceFiles}
                listDeviceFiles={listDeviceFiles}
                openDeviceFile={openDeviceFile}
                createFileInFolder={createFileInFolder}
                createFolderInFolder={createFolderInFolder}
            />

            <div className={styles.editorContainer}>
                {/* Tabs */}
                <div className={styles.tabsBar}>
                    {openFiles.map((file) => {
                        const sourceIcon =
                            file.source === "device"
                                ? "📟"
                                : file.source === "workspace"
                                  ? "📁"
                                  : "⚙️";

                        return (
                            <div
                                key={file.id}
                                onClick={() => setActiveFile(file.id)}
                                className={classNames(
                                    styles.tab,
                                    file.id === activeFile
                                        ? styles.activeTab
                                        : styles.inactiveTab,
                                )}
                            >
                                <span className={styles.icon}>
                                    {sourceIcon}
                                </span>

                                <span className={styles.tabName}>
                                    {file.name}
                                    {file.dirty ? " ●" : ""}
                                </span>

                                {file.id !== "generated:main.py" && (
                                    <button
                                        className={styles.closeBtn}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            closeTab(file.id);
                                        }}
                                    >
                                        ×
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Editor */}
                <div className={styles.editor}>
                    <AceTab
                        key={currentFile?.id}
                        code={currentFile?.content || ""}
                        onCodeChange={handleAceCodeChange}
                    />
                </div>
            </div>
        </div>
    );
}

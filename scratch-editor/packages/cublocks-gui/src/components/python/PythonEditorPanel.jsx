import React, { useState, useRef, useEffect, useCallback } from "react";
import classNames from "classnames";

import WorkspacePanel from "../gui/workspace/WorkspacePanel.jsx";
import MonacoTab from "../MonacoTab/MonacoTab.jsx";
import ErrorPanel from "../ErrorPanel/ErrorPanel";

import styles from "./PythonEditorPanel.css";
import OutputConsole from "./OutputConsole";

export default function PythonEditorPanel({
    workspaceHandle,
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
    runCurrentFile,
    connectionStatus,
    stopExecution,
    updateFileKernel,
    executionOutput,
    expandDeviceFolder,
    renameDeviceNode,
    deleteDeviceNode,
    createDeviceFolder,
    createDeviceFile,
    expandedFolders,
    toggleDeviceFolder,
    createRootFile,
    createRootFolder,
}) {
    const workspaceReady = !!workspaceHandle;

    const deviceReady = connectionStatus === "Connected";
    // or !!serialPort if you prefer

    const runtimeOptions = [
        {
            label: "MicroPython",
            language: "micropython",
            kernel: "micropython",
        },
        { label: "Python (Pyodide)", language: "python", kernel: "python" },
        { label: "JavaScript", language: "javascript", kernel: "javascript" },
        { label: "HTML", language: "html", kernel: "html" },
        { label: "CSS", language: "css", kernel: "css" },
        { label: "JSON", language: "json", kernel: "json" },
        { label: "SQL", language: "sql", kernel: "sql" },
        { label: "C++", language: "cpp", kernel: "cpp" },
        { label: "Text", language: "text", kernel: "text" },
    ];

    const handleRuntimeChange = (e) => {
        const selectedKernel = e.target.value;

        const selectedOption = runtimeOptions.find(
            (opt) => opt.kernel === selectedKernel,
        );

        if (!selectedOption || !currentFile) return;

        updateFileKernel(currentFile.id, {
            language: selectedOption.language,
            kernel: selectedOption.kernel,
        });
    };
    const editorInstanceRef = useRef(null);
    const monacoInstanceRef = useRef(null);

    const handleEditorReady = ({ editor, monaco }) => {
        editorInstanceRef.current = editor;
        monacoInstanceRef.current = monaco;
    };

    const [sidebarWidth, setSidebarWidth] = useState(() => {
        const saved = localStorage.getItem("python-sidebar-width");
        return saved ? Number(saved) : 280;
    });

    const [isDragging, setIsDragging] = useState(false);
    const [isHoveringDivider, setIsHoveringDivider] = useState(false);

    const [cursorPosition, setCursorPosition] = useState({
        line: 1,
        column: 1,
    });

    const [diagnostics, setDiagnostics] = useState([]);

    const handleMouseDown = () => {
        setIsDragging(true);
        document.body.style.userSelect = "none";
    };

    const handleMouseMove = useCallback(
        (e) => {
            if (!isDragging) return;

            const newWidth = Math.max(180, Math.min(500, e.clientX));
            setSidebarWidth(newWidth);
        },
        [isDragging],
    );

    const handleMouseUp = useCallback(() => {
        setIsDragging(false);
        document.body.style.userSelect = "";
    }, []);

    useEffect(() => {
        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, [handleMouseMove, handleMouseUp]);

    useEffect(() => {
        localStorage.setItem("python-sidebar-width", sidebarWidth);
    }, [sidebarWidth]);

    useEffect(() => {
        setDiagnostics([]);
    }, [activeFile]);

    const sourceLabel =
        currentFile?.source === "device"
            ? "Device"
            : currentFile?.source === "workspace"
              ? "Workspace"
              : "Generated";

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.ctrlKey && e.key === "s") {
                e.preventDefault();
                saveCurrentFile();
            }

            if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "s") {
                e.preventDefault();
                uploadCurrentTab();
            }

            if (e.ctrlKey && e.key.toLowerCase() === "w") {
                e.preventDefault();

                if (currentFile?.id !== "generated:main.py") {
                    closeTab(currentFile.id);
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [saveCurrentFile, uploadCurrentTab, closeTab, currentFile]);

    const [waitingForInput, setWaitingForInput] = useState(false);
    const [inputPrompt, setInputPrompt] = useState("");
    const [terminalInput, setTerminalInput] = useState("");
    const [pendingExecution, setPendingExecution] = useState(null);

    const [isRunning, setIsRunning] = useState(false);

    const handleStop = async () => {
        await stopExecution();
        setIsRunning(false);
    };
    const handleDiagnosticsChange = useCallback((markers) => {
        setDiagnostics(markers);
    }, []);
    const handleTerminalSubmit = async () => {
        console.log("Interactive input not implemented yet");
    };

    const [bottomTab, setBottomTab] = useState("output");
    useEffect(() => {
        if (diagnostics.length > 0) {
            setBottomTab("problems");
        }
    }, [diagnostics]);

    useEffect(() => {
        if (executionOutput.length > 0) {
            setBottomTab("output");
        }
    }, [executionOutput]);

    return (
        <div className={styles.container}>
            <div
                style={{
                    width: sidebarWidth,
                    minWidth: sidebarWidth,
                    maxWidth: sidebarWidth,
                    display: "flex",
                    position: "relative",
                }}
            >
                <WorkspacePanel
                    workspaceReady={workspaceReady}
                    deviceReady={deviceReady}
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
                    expandDeviceFolder={expandDeviceFolder}
                    renameDeviceNode={renameDeviceNode}
                    deleteDeviceNode={deleteDeviceNode}
                    createDeviceFolder={createDeviceFolder}
                    createDeviceFile={createDeviceFile}
                    expandedFolders={expandedFolders}
                    toggleDeviceFolder={toggleDeviceFolder}
                    createRootFile={createRootFile}
                    createRootFolder={createRootFolder}
                />

                <div
                    onMouseDown={handleMouseDown}
                    onMouseEnter={() => setIsHoveringDivider(true)}
                    onMouseLeave={() => setIsHoveringDivider(false)}
                    style={{
                        width: "8px",
                        cursor: "col-resize",
                        position: "absolute",
                        top: 0,
                        right: -4,
                        bottom: 0,
                        zIndex: 10,
                        background:
                            isDragging || isHoveringDivider
                                ? "#4a90e2"
                                : "transparent",
                    }}
                />
            </div>

            <div className={styles.editorContainer}>
                <div className={styles.tabsBar}>
                    {openFiles.map((file) => {
                        const sourceIcon =
                            file.source === "device"
                                ? "📟"
                                : file.source === "workspace"
                                  ? "📁"
                                  : "🐍";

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

                <div className={styles.mainContent}>
                    <div className={styles.editor}>
                        <MonacoTab
                            code={currentFile?.content || ""}
                            language={currentFile?.language || "micropython"}
                            onCodeChange={handleAceCodeChange}
                            onCursorChange={setCursorPosition}
                            onDiagnosticsChange={handleDiagnosticsChange}
                            onEditorReady={handleEditorReady}
                        />
                    </div>

                    {(diagnostics.length > 0 ||
                        executionOutput.length > 0 ||
                        isRunning) && (
                        <div className={styles.bottomPanel}>
                            <div className={styles.bottomTabs}>
                                <button
                                    className={
                                        bottomTab === "problems"
                                            ? styles.activeBottomTab
                                            : styles.bottomTab
                                    }
                                    onClick={() => setBottomTab("problems")}
                                >
                                    Problems ({diagnostics.length})
                                </button>

                                <button
                                    className={
                                        bottomTab === "output"
                                            ? styles.activeBottomTab
                                            : styles.bottomTab
                                    }
                                    onClick={() => setBottomTab("output")}
                                >
                                    Output
                                </button>

                                <button
                                    className={
                                        bottomTab === "terminal"
                                            ? styles.activeBottomTab
                                            : styles.bottomTab
                                    }
                                    onClick={() => setBottomTab("terminal")}
                                >
                                    Terminal
                                </button>
                            </div>

                            <div className={styles.bottomContent}>
                                {bottomTab === "problems" && (
                                    <ErrorPanel diagnostics={diagnostics} />
                                )}

                                {bottomTab === "output" && (
                                    <div className={styles.outputWrapper}>
                                        <OutputConsole
                                            output={executionOutput}
                                        />

                                        {waitingForInput && (
                                            <div
                                                className={
                                                    styles.inputContainer
                                                }
                                            >
                                                <div>{inputPrompt}</div>

                                                <input
                                                    value={terminalInput}
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter") {
                                                            handleTerminalSubmit();
                                                        }
                                                    }}
                                                    onChange={(e) =>
                                                        setTerminalInput(
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Enter input..."
                                                />
                                            </div>
                                        )}
                                    </div>
                                )}

                                {bottomTab === "terminal" && (
                                    <div className={styles.terminalPlaceholder}>
                                        Terminal coming soon...
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className={styles.statusBar}>
                    <div className={styles.statusLeft}>
                        <span>{currentFile?.name || "No File"}</span>
                        <span>{currentFile?.kernel || "micropython"}</span>
                        <span>{sourceLabel}</span>
                        <span>UTF-8</span>

                        {currentFile?.dirty && (
                            <span className={styles.unsaved}>Unsaved</span>
                        )}
                    </div>
                    <div
                        style={{
                            display: "flex",
                            gap: "10px",
                            alignItems: "center",
                        }}
                    >
                        <label>Runtime:</label>

                        <select
                            value={currentFile?.kernel || "micropython"}
                            onChange={handleRuntimeChange}
                        >
                            {runtimeOptions.map((option) => (
                                <option
                                    key={option.kernel}
                                    value={option.kernel}
                                >
                                    {option.label}
                                </option>
                            ))}
                        </select>

                        <button onClick={runCurrentFile} disabled={isRunning}>
                            {isRunning ? "Running..." : "▶ Run"}
                        </button>
                    </div>

                    {isRunning && <button onClick={handleStop}>Stop</button>}

                    <div className={styles.statusRight}>
                        <span
                            className={
                                connectionStatus === "Connected"
                                    ? styles.connected
                                    : styles.disconnected
                            }
                        >
                            {connectionStatus === "Connected"
                                ? "🟢 Connected"
                                : "🔴 Disconnected"}
                        </span>

                        <span>
                            Ln {cursorPosition.line}, Col{" "}
                            {cursorPosition.column}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

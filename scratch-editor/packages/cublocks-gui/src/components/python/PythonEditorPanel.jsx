import React, { useState, useRef, useEffect } from "react";
import classNames from "classnames";

import WorkspacePanel from "../gui/workspace/WorkspacePanel.jsx";
import MonacoTab from "../MonacoTab/MonacoTab.jsx";
import ErrorPanel from "../ErrorPanel/ErrorPanel";

import styles from "./PythonEditorPanel.css";
import OutputConsole from "./OutputConsole";

import { runPython, stopPython } from "../../lib/runtime/pythonRunner";
import { createPythonWorker } from "../../lib/runtime/workerManager";
import { getPythonWorker } from "../../lib/runtime/workerManager";

import { parseInputStatements } from "../../lib/runtime/inputParser";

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

    const handleMouseMove = React.useCallback(
        (e) => {
            if (!isDragging) return;

            const newWidth = Math.max(180, Math.min(500, e.clientX));
            setSidebarWidth(newWidth);
        },
        [isDragging],
    );

    const handleMouseUp = React.useCallback(() => {
        setIsDragging(false);
        document.body.style.userSelect = "";
    }, []);

    React.useEffect(() => {
        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, [handleMouseMove, handleMouseUp]);

    React.useEffect(() => {
        localStorage.setItem("python-sidebar-width", sidebarWidth);
    }, [sidebarWidth]);

    React.useEffect(() => {
        setDiagnostics([]);
    }, [activeFile]);

    const sourceLabel =
        currentFile?.source === "device"
            ? "Device"
            : currentFile?.source === "workspace"
              ? "Workspace"
              : "Generated";

    const connectionStatus = "Connected";

    React.useEffect(() => {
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

    const [output, setOutput] = useState([]);
    const [waitingForInput, setWaitingForInput] = useState(false);
    const [inputPrompt, setInputPrompt] = useState("");
    const [terminalInput, setTerminalInput] = useState("");
    const [pendingExecution, setPendingExecution] = useState(null);

    const [isRunning, setIsRunning] = useState(false);

    // const handleRun = async () => {
    //     if (!currentFile?.content || isRunning) return;
    //     setIsRunning(true);
    //     try {
    //         setBottomTab("output");
    //         setOutput(["Running..."]);

    //         const parsed = parseInputStatements(currentFile.content);

    //         if (!parsed.hasInput) {
    //             const result = await runPython(currentFile.content);
    //             // existing logic
    //             return;
    //         }

    //         const result = await runPython(currentFile.content, {
    //             onInputRequest: (prompt) => {
    //                 setWaitingForInput(true);
    //                 setInputPrompt(prompt || "Input:");
    //                 setBottomTab("output");
    //             },
    //         });

    //         setOutput(result.output);

    //         console.log("RUN RESULT:", result);
    //         console.log("MONACO REF:", monacoInstanceRef.current);
    //         console.log("EDITOR REF:", editorInstanceRef.current);

    //         if (!result.success && result.diagnostics?.length) {
    //             const monaco = monacoInstanceRef.current;
    //             const editor = editorInstanceRef.current;

    //             if (monaco && editor) {
    //                 const markers = result.diagnostics.map((diag) => ({
    //                     startLineNumber: diag.line,
    //                     startColumn: diag.column,
    //                     endLineNumber: diag.line,
    //                     endColumn: 999,
    //                     message: diag.message,
    //                     severity: monaco.MarkerSeverity.Error,
    //                 }));

    //                 const model = editor.getModel();

    //                 monaco.editor.setModelMarkers(
    //                     model,
    //                     "python-runtime",
    //                     markers,
    //                 );

    //                 setDiagnostics(markers);
    //                 setBottomTab("problems");
    //             }
    //         }
    //     } finally {
    //         setIsRunning(false);
    //     }
    // };

    const handleRun = async () => {
        if (!currentFile) return;

        setBottomTab("output");
        setIsRunning(true);

        try {
            const code = currentFile.content;
            const parsed = parseInputStatements(code);

            // Normal Python execution
            if (!parsed.hasInput) {
                const result = await runPython(code);

                console.log("RUN RESULT:", result);

                if (result.success) {
                    setOutput(
                        result.output || ["Program executed successfully."],
                    );
                } else {
                    setOutput(
                        result.output || [result.error || "Execution failed"],
                    );
                }

                return;
            }

            // Input() detected
            const beforeLines = parsed.lines.slice(0, parsed.lineIndex);
            const afterLines = parsed.lines.slice(parsed.lineIndex + 1);

            const beforeCode = beforeLines.join("\n");
            const afterCode = afterLines.join("\n");

            // Execute code before input
            if (beforeCode.trim()) {
                const beforeResult = await runPython(beforeCode);

                if (!beforeResult.success) {
                    setOutput(beforeResult.output || [beforeResult.error]);
                    return;
                }

                setOutput(beforeResult.output || []);
            } else {
                setOutput([]);
            }

            // Show input UI
            setWaitingForInput(true);
            setInputPrompt(parsed.prompt.replace(/['"]/g, ""));
            setBottomTab("output");

            setPendingExecution({
                variableName: parsed.variableName,
                afterCode,
            });
        } catch (error) {
            console.error(error);
            setOutput([String(error)]);
        } finally {
            setIsRunning(false);
        }
    };

    const handleStop = () => {
        stopPython();

        setIsRunning(false);
        setOutput((prev) => [...prev, "Execution stopped by user."]);
        setBottomTab("output");
    };

    // const handleTerminalSubmit = () => {
    //     const worker = getPythonWorker();

    //     if (!worker) return;

    //     const value = terminalInput;

    //     worker.postMessage({
    //         type: "input_response",
    //         value,
    //     });

    //     setOutput((prev) => [...prev, `> ${value}`]);
    //     setTerminalInput("");
    //     setWaitingForInput(false);
    // };

    const handleTerminalSubmit = async () => {
        if (!pendingExecution) return;

        const inputValue = terminalInput;

        setOutput((prev) => [...prev, `> ${inputValue}`]);
        setTerminalInput("");
        setWaitingForInput(false);
        setIsRunning(true);

        try {
            const injectedCode = `
${pendingExecution.variableName} = ${JSON.stringify(inputValue)}
${pendingExecution.afterCode}
`;

            const result = await runPython(injectedCode);

            console.log("INPUT RUN RESULT:", result);

            if (result.success) {
                setOutput((prev) => [...prev, ...(result.output || [])]);
            } else {
                setOutput((prev) => [
                    ...prev,
                    ...(result.output || [result.error || "Execution failed"]),
                ]);
            }

            setPendingExecution(null);
        } catch (error) {
            console.error(error);
            setOutput((prev) => [...prev, String(error)]);
        } finally {
            setIsRunning(false);
        }
    };

    const [bottomTab, setBottomTab] = useState("output");
    React.useEffect(() => {
        if (diagnostics.length > 0) {
            setBottomTab("problems");
        }
    }, [diagnostics]);

    React.useEffect(() => {
        if (output.length > 0) {
            setBottomTab("output");
        }
    }, [output]);

    useEffect(() => {
        createPythonWorker();
    }, []);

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
                            onCodeChange={handleAceCodeChange}
                            onCursorChange={setCursorPosition}
                            onDiagnosticsChange={setDiagnostics}
                            onEditorReady={handleEditorReady}
                        />
                    </div>

                    {(diagnostics.length > 0 || output.length > 0) && (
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
                                        <OutputConsole output={output} />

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
                        <span>Python</span>
                        <span>{sourceLabel}</span>
                        <span>UTF-8</span>

                        {currentFile?.dirty && (
                            <span className={styles.unsaved}>Unsaved</span>
                        )}
                    </div>

                    <button onClick={handleRun} disabled={isRunning}>
                        {isRunning ? "Running..." : "▶ Run"}
                    </button>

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

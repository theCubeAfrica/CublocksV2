import React, { useEffect, useRef, useState, useCallback } from "react";
import BlocklyEditor from "./components/BlocklyEditor";
import PythonEditor from "./components/PythonEditor";


import Controls from "./components/Controls";
import Toast from "./components/Toast";
import * as Blockly from "blockly";
import { toolbox } from "./toolbox/toolbox";
import { blocks } from "./blocks/text";
import { foreverblock } from "./blocks/controls";
import "./blocks/esp32";
import "./blocks/controls";
import "./blocks/link";
import "./blocks/modules";
import "./blocks/sensors";
import "./blocks/actuators";
import "./blocks/communication";

import { forBlock } from "./generators/python";
import { pythonGenerator } from "blockly/python";
import { showPrompt } from "./components/PromptModal";
import {
    save as saveToLocalStorage,
    load as loadFromLocalStorage,
} from "./serialization/serialization";

Blockly.common.defineBlocks(blocks);
Blockly.common.defineBlocks(foreverblock);
Object.assign(pythonGenerator.forBlock, forBlock);

const Robotics = () => {
    const blocklyDiv = useRef(null);
    const terminalDiv = useRef(null);

    const workspaceRef = useRef(null);
    const fileInputRef = useRef(null);

    const [view, setView] = useState("blockly");
    const [projectName, setProjectName] = useState("");
    const [isDirty, setIsDirty] = useState(false);
    const [lastSavedFileName, setLastSavedFileName] = useState("");
    const [toastMessage, setToastMessage] = useState("");
    const [code, setCode] = useState("");
    const [editorTheme, setEditorTheme] = useState(
        () => localStorage.getItem("robotics.editorTheme") || "monokai"
    );
    const [fontSize, setFontSize] = useState(() =>
        Number(localStorage.getItem("robotics.fontSize"))
    );

    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(""), 3000);
    };

    const updateCodeFromBlockly = () => {
        if (workspaceRef.current) {
            const generated = pythonGenerator.workspaceToCode(
                workspaceRef.current
            );
            setCode(generated);
        }
    };

    const saveToFile = (fileName) => {
        if (!workspaceRef.current) return;
        const data = Blockly.serialization.workspaces.save(
            workspaceRef.current
        );
        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
        setIsDirty(false);
        showToast(`Project saved as "${fileName}"`);
    };

    const handleSave = () => {
        if (!lastSavedFileName) return handleSaveAs();
        saveToFile(lastSavedFileName);
    };

    const handleSaveAs = async () => {
        try {
            let name = projectName.trim();
            if (!name) {
                name = await showPrompt(
                    "Enter project name to save as:",
                    "untitled"
                );
            }
            if (!name) {
                showToast("Save cancelled");
                return;
            }

            const fileName = name.toLowerCase().endsWith(".cube")
                ? name
                : `${name}.cube`;
            setProjectName(name);
            setLastSavedFileName(fileName);
            saveToFile(fileName);
        } catch (error) {
            console.error("Save As failed:", error);
            showToast("An error occurred while saving.");
        }
    };

    const handleLoadClick = () => {
        if (fileInputRef.current) fileInputRef.current.click();
    };

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target.result);
                if (workspaceRef.current) {
                    Blockly.serialization.workspaces.load(
                        json,
                        workspaceRef.current,
                        true
                    );
                    updateCodeFromBlockly();
                    setProjectName(file.name.replace(/\.cube$/i, ""));
                    setLastSavedFileName(file.name);
                    setIsDirty(false);
                    showToast(`Loaded project "${file.name}"`);
                }
            } catch {
                alert("Invalid JSON file.");
            }
        };
        reader.readAsText(file);
    };

    const handleThemeChange = (theme) => {
        setEditorTheme(theme);
        localStorage.setItem("robotics.editorTheme", theme);
    };

    const handleFontSizeChange = (size) => {
        setFontSize(size);
        localStorage.setItem("robotics.fontSize", size);
    };

    useEffect(() => {
        if (blocklyDiv.current) {
            workspaceRef.current = Blockly.inject(blocklyDiv.current, {
                toolbox,
                media: "./media",
                comments: true,
                css: true,
                disable: false,
                collapse: false,
                scrollbars: true,
                zoom: {
                    controls: true,
                    wheel: true,
                    startScale: 1,
                    maxScale: 4,
                    minScale: 0.25,
                    scaleSpeed: 1.1,
                },
                colours: {
                    fieldShadow: "rgba(255, 255, 255, 0.3)",
                    dragShadowOpacity: 0.6,
                },
                renderer: "liah",
            });
            window.workspaceRef = workspaceRef.current;
            window.updateCodeFromBlockly = updateCodeFromBlockly;

            Blockly.dialog.setPrompt((msg, def, cb) =>
                showPrompt(msg, def).then(cb)
            );
            loadFromLocalStorage(workspaceRef.current);
            updateCodeFromBlockly();
            workspaceRef.current.addChangeListener((e) => {
                if (!e.isUiEvent) {
                    updateCodeFromBlockly();
                    setIsDirty(true);
                    saveToLocalStorage(workspaceRef.current);
                }
            });

            // Notify main process that robotics page is ready
            const { ipcRenderer } = window.require("electron");
            ipcRenderer.send('robotics-ready');

            // Listen for .cube file loading from main process
            const handleLoadCubeFile = (_event, { filePath, data }) => {
                try {
                    const json = JSON.parse(data);
                    if (workspaceRef.current) {
                        Blockly.serialization.workspaces.load(
                            json,
                            workspaceRef.current,
                            true
                        );
                        updateCodeFromBlockly();
                        setProjectName(filePath.split(/[\\/]/).pop().replace(/\.cube$/i, ""));
                        setLastSavedFileName(filePath.split(/[\\/]/).pop());
                        setIsDirty(false);
                        showToast(`Loaded project "${filePath.split(/[\\/]/).pop()}"`);
                    }
                } catch (error) {
                    console.error("Failed to load .cube file:", error);
                    showToast("Failed to load project file");
                }
            };

            ipcRenderer.on('load-cube-file', handleLoadCubeFile);

            // Cleanup listener on unmount
            return () => {
                ipcRenderer.removeListener('load-cube-file', handleLoadCubeFile);
            };
        }

        return () => {
            workspaceRef.current?.dispose();
        };
    }, []);

    return (
        <div className="robotics-root">
            <div
                style={{
                    height: "100vh",
                    width: "100vw",
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: "20px",
                }}
            >
                <Controls
                    view={view}
                    setView={setView}
                    projectName={projectName}
                    setProjectName={setProjectName}
                    handleSave={handleSave}
                    handleSaveAs={handleSaveAs}
                    handleLoadClick={handleLoadClick}
                    fileInputRef={fileInputRef}
                    handleFileChange={handleFileChange}
                    isDirty={isDirty}
                    lastSavedFileName={lastSavedFileName}
                    code={code}
                    showToast={showToast}
                />
                <div
                    style={{
                        flex: 1,
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <BlocklyEditor
                        ref={blocklyDiv}
                        visible={view === "blockly"}
                    />
                    <div style={{ 
                        display: view === "editor" ? "flex" : "none",
                        position: view === "editor" ? "relative" : "absolute",
                        width: "100%",
                        height: "100%"
                    }}>
                        <PythonEditor
                            code={code}
                            setCode={setCode}
                            editorTheme={editorTheme}
                            fontSize={fontSize}
                            handleThemeChange={handleThemeChange}
                            handleFontSizeChange={handleFontSizeChange}
                            setIsDirty={setIsDirty}
                        />
                    </div>
                </div>
                <Toast message={toastMessage} />
            </div>
        </div>
    );
};

export default <Robotics />;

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

// ⬇️ import your custom prompt helper
import { showPrompt } from "./components/PromptModal";

Blockly.common.defineBlocks(blocks);
Blockly.common.defineBlocks(foreverblock);
Object.assign(pythonGenerator.forBlock, forBlock);

const RoboticsElement = () => {
    const blocklyDiv = useRef(null);
    const terminalDiv = useRef(null);

    const workspaceRef = useRef(null);
    const fileInputRef = useRef(null);

    const [view, setView] = useState("blockly");

    // load last project name or default to "Cublocks Project"
    const [projectName, setProjectName] = useState(
        () => localStorage.getItem("robotics.lastProjectName") || "Cublocks Project"
    );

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

    /** --- SAVE AS (.cube) --- **/
    const handleSaveAs = async () => {
        try {
            if (!workspaceRef.current) return;

            // use last remembered name or default
            const baseName =
                projectName && projectName.trim()
                    ? projectName.trim()
                    : "Cublocks Project";

            // strip any extension and add .cube
            const cleanBase = baseName.replace(/\.(json|cube)$/i, "");
            const fileName = `${cleanBase}.cube`;

            const data = Blockly.serialization.workspaces.save(
                workspaceRef.current
            );
            const blob = new Blob([JSON.stringify(data, null, 2)], {
                type: "application/x-cube+json",
            });

            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = fileName;
            a.click();
            URL.revokeObjectURL(url);

            // remember name for next save
            setProjectName(cleanBase);
            localStorage.setItem("robotics.lastProjectName", cleanBase);

            // optional toast
            // showToast(`Project saved as "${fileName}"`);
        } catch (err) {
            console.error("Save As error:", err);
            showToast("An error occurred while saving.");
        }
    };

    /** --- OPEN (.cube) --- **/
    const handleLoadClick = () => {
        if (fileInputRef.current) fileInputRef.current.click();
    };

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const ext = file.name.split(".").pop().toLowerCase();
        if (ext !== "cube") {
            alert("Please select a .cube project file.");
            event.target.value = "";
            return;
        }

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
                    const base = file.name.replace(/\.cube$/i, "");
                    setProjectName(base);
                    localStorage.setItem("robotics.lastProjectName", base);
                    showToast(`Loaded project "${file.name}"`);
                }
            } catch (error) {
                alert("Invalid .cube project file (invalid JSON).");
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
                media: "./static/blocks-media/default",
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

            // 🔴 Override Blockly's dialog prompt to use your React prompt modal
            Blockly.dialog.setPrompt((msg, defaultValue, callback) => {
                // showPrompt should return a Promise<string | null>
                showPrompt(msg, defaultValue).then((value) => {
                    // Blockly expects callback(value) even if value is null
                    callback(value);
                });
            });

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
        }

        return () => {
            workspaceRef.current?.dispose();
        };
    }, []);

    useEffect(() => {
        if (view === "blockly" && workspaceRef.current) {
            requestAnimationFrame(() => {
                Blockly.svgResize(workspaceRef.current);
                workspaceRef.current?.resizeContents?.();
            });
        }
    }, [view]);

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
                    {view === "editor" && (
                        <PythonEditor
                            code={code}
                            setCode={setCode}
                            editorTheme={editorTheme}
                            fontSize={fontSize}
                            handleThemeChange={handleThemeChange}
                            handleFontSizeChange={handleFontSizeChange}
                            setIsDirty={setIsDirty}
                        />
                    )}
                </div>
                <Toast message={toastMessage} />
            </div>
        </div>
    );
};

export default RoboticsElement;

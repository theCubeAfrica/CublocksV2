import React, { useEffect, useRef, useState, useCallback } from "react";
import BlocklyEditor from "./components/BlocklyEditor";
import PythonEditor from "./components/PythonEditor";
import Controls from "./components/Controls";
import Toast from "./components/Toast";
import * as Blockly from "../../node_modules/blockly/dist/blockly_compressed.js";
import "./style/robotics.css"; // Import robotics styles
import { t, getCurrentLocale } from "./i18n/roboticsTranslations";
import { getLogger } from "../common/logger.js";
const config = require("../../config/default");

const blocklyLog = getLogger('renderer:blockly');
const roboticsLog = getLogger('renderer:robotics');

// Import Sentry test utilities (available via browser console)
import "./utils/sentryTestUtils";

const { ipcRenderer } = window.require("electron");

// Create a Proxy for Blockly.Msg before loading built-in blocks so that
// when `blockly/blocks` registers the standard blocks (which validate
// their message tokens immediately), a sensible fallback exists.

const _origMsg = Blockly.Msg || {};
Blockly.Msg = new Proxy(_origMsg, {
    get(target, prop) {
        if (prop in target) return target[prop];
        const key = String(prop);
        if (key === 'CONTROLS_FOR_TITLE') return 'for %1 = %2 to %3 by %4';
        if (key === 'CONTROLS_REPEAT_TITLE') return 'repeat %1 times';
        if (key === 'CONTROLS_REPEAT_INPUT_DO') return 'do';
        if (/TITLE|INPUT|MESSAGE|MSG|OPERATOR|THEN|ELSE|CONDITION|TOOLTIP/.test(key)) {
            return key.toLowerCase().replace(/_/g, ' ') + ' %1';
        }
        return key.toLowerCase().replace(/_/g, ' ');
    },
});

import "../../node_modules/blockly/dist/blocks_compressed.js";
import { getToolbox } from "./toolbox/toolbox";
import { blocks } from "./blocks/text";

import "./blocks/esp32";
import "./blocks/controls";
import "./blocks/link";
import "./blocks/modules";
import "./blocks/actuators";
import "./blocks/communication";
import "./blocks/Operators.js"
import "./blocks/Variables.js"

import { forBlock } from "./generators/python";
import { pythonGenerator } from "../../node_modules/blockly/dist/python_compressed.js";
import { showPrompt } from "./components/PromptModal";
import {
    save as saveToLocalStorage,
    load as loadFromLocalStorage,
} from "./serialization/serialization";



Blockly.common.defineBlocks(blocks);
Object.assign(pythonGenerator.forBlock, forBlock);

// Basic Blockly UI translations for common locales
const blocklyTranslations = {
    es: {
        DELETE_BLOCK: "Eliminar bloque",
        DELETE_X_BLOCKS: "Eliminar %1 bloques",
        DUPLICATE_BLOCK: "Duplicar",
        ADD_COMMENT: "Añadir comentario",
        REMOVE_COMMENT: "Eliminar comentario",
        COLLAPSE_BLOCK: "Contraer bloque",
        EXPAND_BLOCK: "Expandir bloque",
        DISABLE_BLOCK: "Desactivar bloque",
        ENABLE_BLOCK: "Activar bloque",
        HELP: "Ayuda",
        UNDO: "Deshacer",
        REDO: "Rehacer",
        DELETE_ALL: "¿Eliminar todos los %1 bloques?"
    },
    fr: {
        DELETE_BLOCK: "Supprimer le bloc",
        DELETE_X_BLOCKS: "Supprimer %1 blocs",
        DUPLICATE_BLOCK: "Dupliquer",
        ADD_COMMENT: "Ajouter un commentaire",
        REMOVE_COMMENT: "Supprimer le commentaire",
        COLLAPSE_BLOCK: "Réduire le bloc",
        EXPAND_BLOCK: "Développer le bloc",
        DISABLE_BLOCK: "Désactiver le bloc",
        ENABLE_BLOCK: "Activer le bloc",
        HELP: "Aide",
        UNDO: "Annuler",
        REDO: "Refaire",
        DELETE_ALL: "Supprimer tous les %1 blocs ?"
    },
    de: {
        DELETE_BLOCK: "Block löschen",
        DELETE_X_BLOCKS: "%1 Blöcke löschen",
        DUPLICATE_BLOCK: "Duplizieren",
        ADD_COMMENT: "Kommentar hinzufügen",
        REMOVE_COMMENT: "Kommentar entfernen",
        COLLAPSE_BLOCK: "Block einklappen",
        EXPAND_BLOCK: "Block ausklappen",
        DISABLE_BLOCK: "Block deaktivieren",
        ENABLE_BLOCK: "Block aktivieren",
        HELP: "Hilfe",
        UNDO: "Rückgängig",
        REDO: "Wiederholen",
        DELETE_ALL: "Alle %1 Blöcke löschen?"
    },
    ja: {
        DELETE_BLOCK: "ブロックを削除",
        DELETE_X_BLOCKS: "%1 ブロックを削除",
        DUPLICATE_BLOCK: "複製",
        ADD_COMMENT: "コメントを追加",
        REMOVE_COMMENT: "コメントを削除",
        COLLAPSE_BLOCK: "ブロックを折りたたむ",
        EXPAND_BLOCK: "ブロックを展開",
        DISABLE_BLOCK: "ブロックを無効化",
        ENABLE_BLOCK: "ブロックを有効化",
        HELP: "ヘルプ",
        UNDO: "元に戻す",
        REDO: "やり直し",
        DELETE_ALL: "%1 ブロックをすべて削除しますか？"
    },
    'zh-cn': {
        DELETE_BLOCK: "删除块",
        DELETE_X_BLOCKS: "删除 %1 块",
        DUPLICATE_BLOCK: "复制",
        ADD_COMMENT: "添加注释",
        REMOVE_COMMENT: "删除注释",
        COLLAPSE_BLOCK: "折叠块",
        EXPAND_BLOCK: "展开块",
        DISABLE_BLOCK: "禁用块",
        ENABLE_BLOCK: "启用块",
        HELP: "帮助",
        UNDO: "撤销",
        REDO: "重做",
        DELETE_ALL: "删除所有 %1 块？"
    },
    pt: {
        DELETE_BLOCK: "Excluir bloco",
        DELETE_X_BLOCKS: "Excluir %1 blocos",
        DUPLICATE_BLOCK: "Duplicar",
        ADD_COMMENT: "Adicionar comentário",
        REMOVE_COMMENT: "Remover comentário",
        COLLAPSE_BLOCK: "Recolher bloco",
        EXPAND_BLOCK: "Expandir bloco",
        DISABLE_BLOCK: "Desativar bloco",
        ENABLE_BLOCK: "Ativar bloco",
        HELP: "Ajuda",
        UNDO: "Desfazer",
        REDO: "Refazer",
        DELETE_ALL: "Excluir todos os %1 blocos?"
    },
    ar: {
        DELETE_BLOCK: "حذف الكتلة",
        DELETE_X_BLOCKS: "حذف %1 كتل",
        DUPLICATE_BLOCK: "تكرار",
        ADD_COMMENT: "إضافة تعليق",
        REMOVE_COMMENT: "إزالة التعليق",
        COLLAPSE_BLOCK: "طي الكتلة",
        EXPAND_BLOCK: "توسيع الكتلة",
        DISABLE_BLOCK: "تعطيل الكتلة",
        ENABLE_BLOCK: "تفعيل الكتلة",
        HELP: "مساعدة",
        UNDO: "تراجع",
        REDO: "إعادة",
        DELETE_ALL: "حذف جميع الكتل %1؟"
    },
    ru: {
        DELETE_BLOCK: "Удалить блок",
        DELETE_X_BLOCKS: "Удалить %1 блоков",
        DUPLICATE_BLOCK: "Дублировать",
        ADD_COMMENT: "Добавить комментарий",
        REMOVE_COMMENT: "Удалить комментарий",
        COLLAPSE_BLOCK: "Свернуть блок",
        EXPAND_BLOCK: "Развернуть блок",
        DISABLE_BLOCK: "Отключить блок",
        ENABLE_BLOCK: "Включить блок",
        HELP: "Помощь",
        UNDO: "Отменить",
        REDO: "Повторить",
        DELETE_ALL: "Удалить все %1 блоков?"
    }
};

// Blockly locale loader
const loadBlocklyLocale = (localeCode) => {
    // Normalize locale code
    const normalizedLocale = localeCode.toLowerCase();
    const translations = blocklyTranslations[normalizedLocale] || 
                        blocklyTranslations[normalizedLocale.split('-')[0]];
    
    if (translations) {
        // Apply translations to Blockly.Msg
        Object.assign(Blockly.Msg, translations);
        console.log(`Applied Blockly translations for: ${localeCode}`);
    } else {
        console.warn(`No Blockly translations available for: ${localeCode}`);
    }
};

const Robotics = () => {
    const blocklyDiv = useRef(null);
    // const terminalDiv = useRef(null);

    const workspaceRef = useRef(null);
    const fileInputRef = useRef(null);

    const [view, setView] = useState("blockly");
    const [projectName, setProjectName] = useState("");
    const [isDirty, setIsDirty] = useState(false);
    const [lastSavedFileName, setLastSavedFileName] = useState("");
    const [toastMessage, setToastMessage] = useState("");
    const [code, setCode] = useState("");
    const [isConnected, setIsConnected] = useState(false);
    const [lastPort, setLastPort] = useState("");
    const [editorTheme, setEditorTheme] = useState(
        () => localStorage.getItem("robotics.editorTheme") || "monokai"
    );
    const [fontSize, setFontSize] = useState(() =>
        Number(localStorage.getItem("robotics.fontSize"))
    );
    const [isUpdatingCode, setIsUpdatingCode] = useState(false);
    const updateTimeoutRef = useRef(null);

    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(""), 3000);
    };

    const updateCodeFromBlockly = useCallback(() => {
        if (workspaceRef.current) {
            // Clear existing timeout
            if (updateTimeoutRef.current) {
                clearTimeout(updateTimeoutRef.current);
            }
            
            // Show updating indicator
            setIsUpdatingCode(true);
            
            // Debounced update for smooth hot reloading
            updateTimeoutRef.current = setTimeout(() => {
                // If workspace is empty, clear the code editor
                const topBlocks = workspaceRef.current.getTopBlocks(false);
                if (topBlocks.length === 0) {
                    console.log("[updateCodeFromBlockly] Workspace empty, clearing code");
                    setCode("");
                    setIsUpdatingCode(false);
                    return;
                }
                const generated = pythonGenerator.workspaceToCode(
                    workspaceRef.current
                );
                console.log("[updateCodeFromBlockly] Generated code:", generated);
                setCode(generated);
                
                // Hide updating indicator after a brief moment
                setTimeout(() => setIsUpdatingCode(false), 150);
            }, 100); // 100ms debounce for smooth updates
        }
    }, []);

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
            // Listen for locale changes from Settings
            const handleLocaleChange = (_event, localeCode) => {
                // Load Blockly messages for the selected locale
                loadBlocklyLocale(localeCode);
                
                // Reload toolbox with new translations
                if (workspaceRef.current) {
                    workspaceRef.current.updateToolbox(getToolbox(localeCode));
                }
                
                // Show toast notification
                showToast(`Language changed to ${localeCode}`);
                localStorage.setItem('blockly.locale', localeCode);
            };
            
            ipcRenderer.on('locale-changed', handleLocaleChange);
            
            // Load saved locale on startup
            const savedLocale = localStorage.getItem('cublocks.locale') || 'en';
            if (savedLocale !== 'en') {
                loadBlocklyLocale(savedLocale);
            }
            
            // Patch Blockly to handle missing dropdown elements safely
            if (Blockly.DropDownDiv && Blockly.DropDownDiv.hide) {
                const originalHide = Blockly.DropDownDiv.hide;
                Blockly.DropDownDiv.hide = function() {
                    try {
                        return originalHide.call(this);
                    } catch (e) {
                        // Silently ignore missing DIV errors during resize
                        console.debug('DropDownDiv hide error (ignored):', e.message);
                    }
                };
            }

            // Patch context menu to handle undefined displayText
            if (Blockly.ContextMenuRegistry) {
                const originalGetOptions = Blockly.ContextMenuRegistry.registry.getContextMenuOptions;
                Blockly.ContextMenuRegistry.registry.getContextMenuOptions = function(scope) {
                    try {
                        const options = originalGetOptions.call(this, scope);
                        // Filter out options with undefined displayText
                        return options.filter(opt => {
                            if (typeof opt.displayText === 'function') {
                                try {
                                    const text = opt.displayText(scope);
                                    return text !== undefined && text !== null;
                                } catch (e) {
                                    console.debug('Context menu displayText error (filtered):', e.message);
                                    return false;
                                }
                            }
                            return opt.displayText !== undefined && opt.displayText !== null;
                        });
                    } catch (e) {
                        console.warn('Context menu error:', e);
                        return [];
                    }
                };
            }

            workspaceRef.current = Blockly.inject(blocklyDiv.current, {
                toolbox: getToolbox(getCurrentLocale()),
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
                    maxScale: 3,
                    minScale: 0.25,
                    scaleSpeed: 1.1,
                },
                colours: {
                    fieldShadow: "rgba(255, 255, 255, 0.3)",
                    dragShadowOpacity: 0.4, // Reduced opacity for better performance
                },
                renderer: "zelos", // Use Zelos renderer for better performance
            });
            
            // Initialize Blockly's dropdown div container (fixes "Cannot read properties of undefined (reading 'remove')" error)
            if (Blockly.DropDownDiv) {
                Blockly.DropDownDiv.createDom();
            }

            // PERFORMANCE: Optimize drag performance with throttled updates
            let dragThrottleId = null;
            workspaceRef.current.addChangeListener((event) => {
                if (event.type === Blockly.Events.BLOCK_DRAG) {
                    // Throttle drag events to improve performance
                    if (dragThrottleId) {
                        clearTimeout(dragThrottleId);
                    }
                    dragThrottleId = setTimeout(() => {
                        // Only update code after drag is complete
                        if (!event.isStart) {
                            updateCodeFromBlockly();
                        }
                    }, 100);
                } else if (event.type !== Blockly.Events.UI) {
                    // Update code for non-UI events immediately
                    updateCodeFromBlockly();
                }
            });

            // Disable expensive operations during drag
            const originalUpdateCode = updateCodeFromBlockly;
            workspaceRef.current.updateCodeFromBlockly = () => {
                if (!workspaceRef.current.isDragging()) {
                    originalUpdateCode();
                }
            };
            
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
                ipcRenderer.removeListener('locale-changed', handleLocaleChange);
            };
        }

        return () => {
            if (updateTimeoutRef.current) {
                clearTimeout(updateTimeoutRef.current);
            }
            if (Blockly.DropDownDiv) {
                Blockly.DropDownDiv.hideWithoutAnimation();
            }
            if (Blockly.WidgetDiv) {
                Blockly.WidgetDiv.hide();
            }
            workspaceRef.current?.dispose();
        };
    }, []);
    
    // Autosave workspace every 30 seconds
    useEffect(() => {
        const autoSaveInterval = setInterval(() => {
            if (workspaceRef.current) {
                try {
                    const state = Blockly.serialization.workspaces.save(workspaceRef.current);
                    const topBlocks = workspaceRef.current.getTopBlocks(false);
                    
                    // Only save if workspace has blocks
                    if (topBlocks.length > 0) {
                        localStorage.setItem('cublocks_autosave', JSON.stringify({
                            state,
                            timestamp: Date.now(),
                            projectName: projectName || 'untitled'
                        }));
                    }
                } catch (e) {
                    console.error('Autosave failed:', e);
                }
            }
        }, config.app.autosaveInterval); // Configurable autosave interval (default: 30 seconds)

        return () => clearInterval(autoSaveInterval);
    }, [projectName]);

    // On mount, check for autosave and offer to restore
    useEffect(() => {
        const autosave = localStorage.getItem('cublocks_autosave');
        if (autosave && workspaceRef.current) {
            try {
                const { state, timestamp, projectName: savedName } = JSON.parse(autosave);
                const age = Date.now() - timestamp;
                
                // If autosave is less than 1 hour old, offer to restore
                if (age < 3600000) {
                    const timeAgo = Math.floor(age / 60000);
                    const shouldRestore = confirm(
                        `Found an autosaved workspace from ${timeAgo} minute${timeAgo !== 1 ? 's' : ''} ago` +
                        (savedName ? ` (${savedName})` : '') + 
                        '. Restore it?'
                    );
                    if (shouldRestore) {
                        Blockly.serialization.workspaces.load(state, workspaceRef.current);
                        if (savedName) setProjectName(savedName);
                        updateCodeFromBlockly();
                        showToast('Workspace restored from autosave');
                    }
                }
            } catch (e) {
                console.error('Failed to restore autosave:', e);
            }
        }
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
                    overflow: "visible", // Allow blocks to be dragged outside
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
                    isConnected={isConnected}
                    onConnectionChange={setIsConnected}
                    lastPort={lastPort}
                    onLastPortChange={setLastPort}
                />
                <div
                    style={{
                        flex: 1,
                        overflow: "visible", // FIXED: Allow blocks to overflow during drag
                        display: "flex",
                        flexDirection: "column",
                        position: "relative", // Ensure proper stacking context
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
                        height: "100%",
                        top: 0,
                        left: 0
                    }}>
                        <PythonEditor
                            code={code}
                            setCode={setCode}
                            editorTheme={editorTheme}
                            fontSize={fontSize}
                            handleThemeChange={handleThemeChange}
                            handleFontSizeChange={handleFontSizeChange}
                            setIsDirty={setIsDirty}
                            isConnected={isConnected}
                            isUpdatingCode={isUpdatingCode}
                            lastPort={lastPort}
                        />
                    </div>
                </div>
                <Toast message={toastMessage} />
            </div>
        </div>
    );
};

export default <Robotics />;

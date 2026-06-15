import classNames from "classnames";
import omit from "lodash.omit";
import PropTypes from "prop-types";
import React, { useEffect, useCallback, useState, useRef } from "react";
import {
    defineMessages,
    FormattedMessage,
    injectIntl,
    intlShape,
} from "react-intl";
import { connect } from "react-redux";
import MediaQuery from "react-responsive";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import tabStyles from "react-tabs/style/react-tabs.css";
import VM from "@scratch/scratch-vm";
import Renderer from "@scratch/scratch-render";

import Blocks from "../../containers/blocks.jsx";
import CostumeTab from "../../containers/costume-tab.jsx";
import TargetPane from "../../containers/target-pane.jsx";
import SoundTab from "../../containers/sound-tab.jsx";
import StageWrapper from "../../containers/stage-wrapper.jsx";
import Loader from "../loader/loader.jsx";
import Box from "../box/box.jsx";
import MenuBar from "../menu-bar/menu-bar.jsx";
import CostumeLibrary from "../../containers/costume-library.jsx";
import BackdropLibrary from "../../containers/backdrop-library.jsx";
import Watermark from "../../containers/watermark.jsx";

import Backpack from "../../containers/backpack.jsx";
import WebGlModal from "../../containers/webgl-modal.jsx";
import TipsLibrary from "../../containers/tips-library.jsx";
import Cards from "../../containers/cards.jsx";
import Alerts from "../../containers/alerts.jsx";
import DragLayer from "../../containers/drag-layer.jsx";
import ConnectionModal from "../../containers/connection-modal.jsx";
import TelemetryModal from "../telemetry-modal/telemetry-modal.jsx";

import layout, { STAGE_SIZE_MODES } from "../../lib/layout-constants";
import { resolveStageSize } from "../../lib/screen-utils";
import { themeMap } from "../../lib/themes";
import { AccountMenuOptionsPropTypes } from "../../lib/account-menu-options";

import styles from "./gui.css";
import addExtensionIcon from "./icon--extensions.svg";
import codeIcon from "./icon--code.svg";
import pythonIcon from "./icons8-code-96.png";
import costumesIcon from "./icon--costumes.svg";
import soundsIcon from "./icon--sounds.svg";
import DebugModal from "../debug-modal/debug-modal.jsx";
import { setPlatform } from "../../reducers/platform.js";
import { PLATFORM } from "../../lib/platform.js";

import AceTab from "../AceTab/AceTab.jsx";
import { blocksToPython } from "../blocks-to-python/blocks-to-python.js"; // Add this import!
import Toast from "../Toast/Toast.jsx"; // import it

// Helper: simple sleep
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const messages = defineMessages({
    addExtension: {
        id: "gui.gui.addExtension",
        description: "Button to add an extension in the target pane",
        defaultMessage: "Add Extension",
    },
    // ESP32 / Serial Toast Messages
    toastConnected: {
        id: "gui.esp32.connected",
        defaultMessage: "Connected to Microcontroller",
        description: "Toast shown when successfully connected via Web Serial",
    },
    toastDisconnected: {
        id: "gui.esp32.disconnected",
        defaultMessage: "Disconnected from Microcontroller",
        description: "Toast when user disconnects or connection drops",
    },
    toastRunning: {
        id: "gui.esp32.running",
        defaultMessage: "Running code on Microcontroller...",
        description: "Toast when starting to run code directly",
    },
    toastRunComplete: {
        id: "gui.esp32.runComplete",
        defaultMessage: "Code is running",
        description: "Toast after code execution starts",
    },
    toastUploading: {
        id: "gui.esp32.uploading",
        defaultMessage: "Uploading code to Microcontroller...",
        description: "Toast during file upload to main.py",
    },
    toastUploadedSuccess: {
        id: "gui.esp32.uploadedSuccess",
        defaultMessage:
            "Code uploaded successfully and Microcontroller restarted!",
        description: "Toast on successful upload and reset",
    },
    toastStopped: {
        id: "gui.esp32.stopped",
        defaultMessage: "Execution stopped (Ctrl-C)",
        description: "Toast when stopping running code",
    },
    toastReset: {
        id: "gui.esp32.reset",
        defaultMessage: "Soft reset sent to Microcontroller",
        description: "Toast when sending soft reset (Ctrl-D)",
    },
    toastNotConnected: {
        id: "gui.esp32.notConnected",
        defaultMessage: "Microcontroller not connected",
        description: "Error when trying to run/upload without connection",
    },
    toastUploadFailed: {
        id: "gui.esp32.uploadFailed",
        defaultMessage: "Upload failed — try reconnecting",
        description: "Toast when upload encounters an error",
    },
    toastAccessDenied: {
        id: "gui.esp32.accessDenied",
        defaultMessage: "Access denied to Microcontroller",
        description: "When user cancels port selection",
    },
    toastUnexpectedDisconnect: {
        id: "gui.esp32.unexpectedDisconnect",
        defaultMessage: "Microcontroller disconnected unexpectedly",
        description: "When connection drops during use",
    },
});

// Cache this value to only retrieve it once the first time.
// Assume that it doesn't change for a session.
let isRendererSupported = null;

const buildTree = (files) => {
    const root = {};

    files.forEach((file) => {
        const parts = file.path.split("/");

        let current = root;

        parts.forEach((part, index) => {
            const isFile = index === parts.length - 1;

            if (isFile) {
                current[part] = file;
            } else {
                current[part] = current[part] || {};

                current = current[part];
            }
        });
    });

    return root;
};

const TreeNode = ({ name, node, onOpen, onRename, onDelete }) => {
    const [expanded, setExpanded] = useState(true);

    const isFile = node.path !== undefined;

    if (isFile) {
        return (
            <div
                style={{
                    paddingLeft: "16px",
                    cursor: "pointer",
                }}
                onClick={() => onOpen(node)}
                onContextMenu={(e) => {
                    e.preventDefault();

                    const action = window.prompt(
                        `Action for ${name}\n\nrename | delete`,
                    );

                    if (action === "rename") {
                        onRename(node);
                    }

                    if (action === "delete") {
                        onDelete(node);
                    }
                }}
            >
                📄 {name}
            </div>
        );
    }

    return (
        <div>
            <div
                style={{
                    cursor: "pointer",
                    fontWeight: "bold",
                }}
                onClick={() => setExpanded(!expanded)}
            >
                {expanded ? "📂" : "📁"} {name}
            </div>

            {expanded &&
                Object.entries(node).map(([childName, childNode]) => (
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
    );
};

const GUIComponent = (props) => {
    const {
        accountMenuOptions,
        accountNavOpen,
        activeTabIndex,
        alertsVisible,
        authorId,
        authorThumbnailUrl,
        authorUsername,
        basePath,
        backdropLibraryVisible,
        backpackHost,
        backpackVisible,
        blocksId,
        blocksTabVisible,
        cardsVisible,
        canChangeLanguage,
        canChangeTheme,
        canCreateNew,
        canEditTitle,
        canManageFiles,
        canRemix,
        canSave,
        canCreateCopy,
        canShare,
        canUseCloud,
        children,
        connectionModalVisible,
        costumeLibraryVisible,
        costumesTabVisible,
        debugModalVisible,
        onDebugModalClose,
        onTutorialSelect,
        enableCommunity,
        intl,
        isCreating,
        isFullScreen,
        isPlayerOnly,
        isRtl,
        isShared,
        isTelemetryEnabled,
        isTotallyNormal,
        loading,
        logo,
        manuallySaveThumbnails,
        renderLogin,
        onClickAbout,
        onClickMyButton,
        onClickLinkButton,
        //serial
        onClickConnectButton,
        //serial
        onClickAccountNav,
        onCloseAccountNav,
        onLogOut,
        onOpenRegistration,
        onToggleLoginOpen,
        onActivateCostumesTab,
        onActivateSoundsTab,
        onActivateTab,
        onClickLogo,
        onExtensionButtonClick,
        onNewSpriteClick,
        onNewLibraryCostumeClick,
        onNewLibraryBackdropClick,
        onProjectTelemetryEvent,
        onRequestCloseBackdropLibrary,
        onRequestCloseCostumeLibrary,
        onRequestCloseDebugModal,
        onRequestCloseTelemetryModal,
        onSeeCommunity,
        onShare,
        onShowPrivacyPolicy,
        onStartSelectingFileUpload,
        onTelemetryModalCancel,
        onTelemetryModalOptIn,
        onTelemetryModalOptOut,
        onUpdateProjectThumbnail,
        showComingSoon,
        soundsTabVisible,
        stageSizeMode,
        targetIsStage,
        telemetryModalVisible,
        theme,
        tipsLibraryVisible,
        useExternalPeripheralList,
        username,
        userOwnsProject,
        hideTutorialProjects,
        vm,
        ...componentProps
    } = omit(props, "dispatch", "setPlatform");
    if (children) {
        return <Box {...componentProps}>{children}</Box>;
    }
    // -------------------------------
    const [toast, setToast] = useState(null);

    // const showToast = (message, duration = 3000) => {
    //     setToast({ message, duration });
    // };
    const showToast = (messageNode, duration = 3000) => {
        setToast({ message: messageNode, duration });
    };
    //.......................................................

    //................................................................
    const [generatedPythonCode, setGeneratedPythonCode] =
        useState("# Loading...");
    const blockListenerRef = useRef(null);

    // === CLEAN & SIMPLE Python generation ===
    useEffect(() => {
        if (!vm) return;

        const updateCode = () => {
            const newCode = blocksToPython(vm);
            setGeneratedPythonCode(newCode);
        };

        // VM events
        const events = [
            "BLOCK_DRAG_END",
            "BLOCK_CREATE",
            "BLOCK_DELETE",
            "BLOCK_CHANGE",
            "PROJECT_LOADED",
        ];
        events.forEach((e) => vm.runtime.on(e, updateCode));

        // Blockly workspace listener (debounced)
        if (typeof Blockly !== "undefined") {
            const workspace = Blockly.getMainWorkspace();
            if (workspace) {
                const listener = () => {
                    clearTimeout(blockListenerRef.current);
                    blockListenerRef.current = setTimeout(updateCode, 150);
                };
                workspace.addChangeListener(listener);
                blockListenerRef.current = listener;
            }
        }

        updateCode(); // Initial generation

        return () => {
            events.forEach((e) => vm.runtime.off(e, updateCode));
            if (typeof Blockly !== "undefined" && blockListenerRef.current) {
                Blockly.getMainWorkspace()?.removeChangeListener(
                    blockListenerRef.current,
                );
            }
            clearTimeout(blockListenerRef.current);
        };
    }, [vm]);

    // Optional: preserve user edits (remove if you want always-fresh generated code)

    //bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb

    const [workspaceFiles, setWorkspaceFiles] = useState([]);
    const [deviceFiles, setDeviceFiles] = useState([]);

    const deviceResponseBuffer = useRef("");
    const deviceFileBuffer = useRef("");
    const [workspaceHandle, setWorkspaceHandle] = useState(null);
    const [openFiles, setOpenFiles] = useState([
        {
            id: "generated:main.py",
            name: "main.py",
            content: generatedPythonCode,
            source: "generated",
            dirty: false,
        },
    ]);

    const [activeFile, setActiveFile] = useState("generated:main.py");
    const currentFile =
        openFiles.find((file) => file.id === activeFile) || openFiles[0];
    const fileContentBuffer = useRef("");

    useEffect(() => {
        setOpenFiles((files) =>
            files.map((file) =>
                file.id === "generated:main.py"
                    ? {
                          ...file,
                          content: generatedPythonCode,
                          source: "generated",
                          dirty: false,
                      }
                    : file,
            ),
        );
        setActiveFile("generated:main.py");
    }, [generatedPythonCode]);

    const handleAceCodeChange = (newCode) => {
        setOpenFiles((files) =>
            files.map((file) =>
                file.id === activeFile
                    ? {
                          ...file,
                          content: newCode,
                          dirty: true,
                      }
                    : file,
            ),
        );
    };

    // const buildTree = (files) => {
    //     const root = {};

    //     files.forEach((file) => {
    //         const parts = file.path.split("/");

    //         let current = root;

    //         parts.forEach((part, index) => {
    //             const isFile = index === parts.length - 1;

    //             if (isFile) {
    //                 current[part] = file;
    //             } else {
    //                 current[part] = current[part] || {};

    //                 current = current[part];
    //             }
    //         });
    //     });

    //     return root;
    // };

    // const TreeNode = ({ name, node, onOpen }) => {
    //     const [expanded, setExpanded] = useState(true);

    //     const isFile = node.path !== undefined;

    //     if (isFile) {
    //         return (
    //             <div
    //                 style={{
    //                     paddingLeft: 20,
    //                     cursor: "pointer",
    //                 }}
    //                 onClick={() => onOpen(node)}
    //             >
    //                 📄 {name}
    //             </div>
    //         );
    //     }

    //     return (
    //         <div>
    //             <div
    //                 style={{
    //                     cursor: "pointer",
    //                 }}
    //                 onClick={() => setExpanded(!expanded)}
    //             >
    //                 {expanded ? "📂" : "📁"} {name}
    //             </div>

    //             {expanded &&
    //                 Object.entries(node).map(([childName, childNode]) => (
    //                     <TreeNode
    //                         key={childName}
    //                         name={childName}
    //                         node={childNode}
    //                         onOpen={onOpen}
    //                     />
    //                 ))}
    //         </div>
    //     );
    // };

    const workspaceTree = buildTree(
        workspaceFiles.filter((item) => item.kind === "file"),
    );

    const openWorkspace = async () => {
        try {
            const dirHandle = await window.showDirectoryPicker();

            setWorkspaceHandle(dirHandle);

            const files = [];

            const scanDirectory = async (directoryHandle, currentPath = "") => {
                for await (const entry of directoryHandle.values()) {
                    const path = currentPath
                        ? `${currentPath}/${entry.name}`
                        : entry.name;

                    files.push({
                        name: entry.name,
                        path,
                        kind: entry.kind,
                        handle: entry,
                    });

                    if (entry.kind === "directory") {
                        await scanDirectory(entry, path);
                    }
                }
            };

            await scanDirectory(dirHandle);

            setWorkspaceFiles(files);
        } catch (err) {
            console.error(err);
        }
    };

    const openWorkspaceFile = async (file) => {
        if (file.kind !== "file") return;

        const f = await file.handle.getFile();

        const content = await f.text();

        const existing = openFiles.find(
            (item) => item.id === `workspace:${file.path}`,
        );

        if (!existing) {
            setOpenFiles((files) => [
                ...files,
                {
                    id: `workspace:${file.path}`,
                    name: file.name,
                    path: file.path,
                    content,
                    handle: file.handle,
                    source: "workspace",
                    dirty: false,
                },
            ]);
        }

        setActiveFile(`workspace:${file.path}`);
    };

    // const closeTab = (fileId) => {
    //     const remainingFiles = openFiles.filter((file) => file.id !== fileId);

    //     setOpenFiles(remainingFiles);

    //     if (activeFile === fileId) {
    //         if (remainingFiles.length > 0) {
    //             setActiveFile(remainingFiles[remainingFiles.saveCurrentFilelength - 1].id);
    //         } else {
    //             setActiveFile("main.py");
    //         }
    //     }
    // };
    const closeTab = (fileId) => {
        const index = openFiles.findIndex((f) => f.id === fileId);

        const remainingFiles = openFiles.filter((f) => f.id !== fileId);

        setOpenFiles(remainingFiles);

        if (activeFile === fileId) {
            const nextFile = remainingFiles[index - 1] || remainingFiles[0];

            if (nextFile) {
                setActiveFile(nextFile.id);
            }
        }
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
                e.preventDefault();
                saveCurrentFile();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    const saveCurrentFile = async () => {
        const file = openFiles.find((f) => f.id === activeFile);

        if (!file?.handle) return;

        if (file.source === "device") {
            await uploadFileToDevice(file.name, file.content);
            showToast("Uploaded to Device");

            return;
        }

        try {
            const writable = await file.handle.createWritable();

            await writable.write(file.content);

            await writable.close();

            setOpenFiles((files) =>
                files.map((f) =>
                    f.id === activeFile
                        ? {
                              ...f,
                              dirty: false,
                          }
                        : f,
                ),
            );
        } catch (err) {
            console.error(err);
        }
    };

    // const newFile = async () => {
    //     const name =
    //         prompt("File name");

    //     if (!name) return;

    //     const newFile = {
    //         id: name,
    //         name,
    //         content: "",
    //         source: "workspace",
    //         dirty: true,
    //     };

    //     setOpenFiles(files => [
    //         ...files,
    //         newFile
    //     ]);

    //     setActiveFile(name);
    // };

    const newFile = async () => {
        if (!workspaceHandle) return;

        const name = prompt("File name");

        if (!name) return;

        const handle = await workspaceHandle.getFileHandle(name, {
            create: true,
        });

        setWorkspaceFiles((files) => [
            ...files,
            {
                name,
                path,
                kind: "file",
                handle,
            },
        ]);

        openWorkspaceFile({
            name,
            path,
            kind: "file",
            handle,
        });
    };

    const newFolder = async () => {
        if (!workspaceHandle) return;

        const name = prompt("Folder name");

        if (!name) return;

        await workspaceHandle.getDirectoryHandle(name, { create: true });

        const files = [];

        for await (const entry of workspaceHandle.values()) {
            files.push({
                name: entry.name,
                path: entry.path,
                kind: entry.kind,
                handle: entry,
            });
        }

        setWorkspaceFiles(files);
    };

    const renameFile = async (file) => {
        alert(
            "Browser File System API does not support direct rename.\n\nUse copy + delete later.",
        );
    };

    const deleteFile = async (file) => {
        if (!workspaceHandle) return;

        const confirmed = window.confirm(`Delete ${file.name}?`);

        if (!confirmed) return;

        await workspaceHandle.removeEntry(file.name);

        setWorkspaceFiles((files) => files.filter((f) => f.id !== file.name));

        setOpenFiles((files) => files.filter((f) => f.id !== file.name));
    };

    const listDeviceFiles = async () => {
        if (!serialPort) return;

        try {
            await sendCtrl("\x03");
            await sleep(200);

            const writer = serialPort.writable.getWriter();

            const command = `
import os, json
print("JSON_FILES:" + json.dumps(os.listdir()))
`;

            await writer.write(new TextEncoder().encode(command + "\r"));

            writer.releaseLock();
        } catch (err) {
            console.error(err);
        }
    };
    const openDeviceFile = async (fileName) => {
        if (!serialPort) return;

        try {
            await sendCtrl("\x03");
            await sleep(200);

            const writer = serialPort.writable.getWriter();

            const command = `
import json
print("JSON_FILE:" + json.dumps({
    "name":"${fileName}",
    "content":open("${fileName}").read()
}))
`;

            await writer.write(new TextEncoder().encode(command + "\r"));

            writer.releaseLock();
        } catch (err) {
            console.error(err);
        }
    };

    const uploadFileToDevice = async (fileName, content) => {
        if (!serialPort) {
            showToast(
                <FormattedMessage {...messages.toastNotConnected} />,
                3000,
            );
            return false;
        }

        setConnectionStatus(`Uploading ${fileName}...`);

        try {
            // Interrupt program
            await sendCtrl("\x03");
            await sleep(500);

            // Enter raw REPL
            await sendCtrl("\x01");
            await sleep(200);

            const writer = serialPort.writable.getWriter();

            // Open target file
            await writer.write(
                new TextEncoder().encode(
                    `f=open('${fileName}','wb')\nw=f.write\n`,
                ),
            );

            // Convert content to bytes
            const encoder = new TextEncoder();
            const data = encoder.encode(content);

            const chunkSize = 48;
            let uploaded = 0;

            for (let i = 0; i < data.length; i += chunkSize) {
                const chunk = data.slice(i, i + chunkSize);

                const cmd = `w(bytes(${JSON.stringify(Array.from(chunk))}))\n`;

                await writer.write(new TextEncoder().encode(cmd));

                uploaded += chunk.length;

                const progress = Math.round((uploaded / data.length) * 100);

                setConnectionStatus(`Uploading ${fileName}... ${progress}%`);
            }

            // Close file
            await writer.write(
                new TextEncoder().encode("f.close()\ndel f,w\n\x04"),
            );

            writer.releaseLock();

            // Exit raw REPL
            await sendCtrl("\x02");

            await sleep(300);

            // Restart only important files
            if (fileName === "main.py" || fileName === "boot.py") {
                await sendCtrl("\x04");
            }

            setConnectionStatus(`${fileName} uploaded`);
            setOpenFiles((files) =>
                files.map((f) =>
                    f.id === activeFile
                        ? {
                              ...f,
                              dirty: false,
                          }
                        : f,
                ),
            );
            listDeviceFiles();

            return true;
        } catch (err) {
            console.error(err);

            setConnectionStatus(`Upload failed`);
            setOpenFiles((files) =>
                files.map((f) =>
                    f.id === activeFile
                        ? {
                              ...f,
                              dirty: true,
                          }
                        : f,
                ),
            );
            listDeviceFiles();
            return false;
        }
    };
    const uploadCurrentTab = async () => {
        const file = openFiles.find((f) => f.id === activeFile);
        if (!file) return;
        await uploadFileToDevice(file.name, file.content);
    };
    const openOrUpdateTab = (
        name,
        content,
        source = "workspace",
        handle = null,
    ) => {
        const id = `${source}:${name}`;

        setOpenFiles((files) => {
            const existing = files.find((f) => f.id === id);

            if (existing) {
                setActiveFile(id);

                return files.map((f) =>
                    f.id === id
                        ? {
                              ...f,
                              content,
                              handle: handle ?? f.handle,
                              dirty: false,
                          }
                        : f,
                );
            }

            const newFile = {
                id,
                name,
                content,
                source,
                handle,
                dirty: false,
            };

            setActiveFile(id);

            return [...files, newFile];
        });
    };

    //bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb

    //useEffect(() => setAceCode(generatedPythonCode), [generatedPythonCode]);

    //const handleAceCodeChange = (newCode) => setAceCode(newCode);

    //serial
    // === Live Terminal Support ===
    const [terminalOutput, setTerminalOutput] = useState("");
    const terminalEndRef = useRef(null);

    // Auto-scroll terminal
    useEffect(() => {
        terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [terminalOutput]);

    // === FULL ESP32 WebSerial Control (Connect, Run, Upload, Stop, Reset) ===
    const [serialPort, setSerialPort] = useState(null);

    const [connectionStatus, setConnectionStatus] = useState("Disconnected");
    const readerRef = useRef(null);

    const connectSerial = async () => {
        if (serialPort) {
            // Disconnect
            try {
                if (readerRef.current) await readerRef.current.cancel();
                await serialPort.close();
                // showToast("Connected to ESP32!", 3000);
            } catch (e) {
                // showToast("Connected to ESP32!", 3000);
            }
            setSerialPort(null);
            setConnectionStatus("Disconnected");
            setTerminalOutput(""); // clear terminal
            // Disconnect
            showToast(
                <FormattedMessage {...messages.toastDisconnected} />,
                3000,
            );
            // showToast("Disconnected from Microcontroller", 3000);
            return;
        }

        try {
            const port = await navigator.serial.requestPort();
            await port.open({ baudRate: 115200 });

            const reader = port.readable.getReader();
            const decoder = new TextDecoder();
            readerRef.current = reader;

            setSerialPort(port);
            setConnectionStatus("Connected");
            setTerminalOutput((prev) => prev + "Connected to ESP32!\n");
            // showToast("Connected to Microcontroller", 3000);
            // Successful connect
            showToast(<FormattedMessage {...messages.toastConnected} />, 3000);

            // Live reading loop
            (async () => {
                try {
                    while (true) {
                        const { value, done } = await reader.read();
                        if (done) break;
                        if (value) {
                            const text = decoder.decode(value, {
                                stream: true,
                            });
                            // setTerminalOutput((prev) => prev + text);
                            setTerminalOutput((prev) => prev + text);

                            // if (text.includes("FILELIST_START")) {
                            //     const lines = text.split("\n");

                            //     const files = [];

                            //     let capture = false;

                            //     for (const line of lines) {
                            //         if (line.includes("FILELIST_START")) {
                            //             capture = true;
                            //             continue;
                            //         }

                            //         if (line.includes("FILELIST_END")) {
                            //             capture = false;
                            //             continue;
                            //         }

                            //         if (capture && line.trim()) {
                            //             files.push({
                            //                 name: line.trim(),
                            //                 source: "device",
                            //             });
                            //         }
                            //     }

                            //     setDeviceFiles(files);
                            // }

                            deviceResponseBuffer.current += text;

                            const regex = /JSON_FILES:(\[.*?\])/s;

                            const match =
                                deviceResponseBuffer.current.match(regex);

                            if (match) {
                                try {
                                    const fileNames = JSON.parse(match[1]);
                                    deviceFileBuffer.current += text;

                                    const files = fileNames.map((name) => ({
                                        name,
                                        source: "device",
                                    }));

                                    setDeviceFiles(files);

                                    deviceResponseBuffer.current = "";
                                } catch (err) {
                                    console.error(err);
                                }
                            }
                            deviceFileBuffer.current += text;

                            const fileMatch = deviceFileBuffer.current.match(
                                /JSON_FILE:(\{[\s\S]*?\})/,
                            );

                            if (fileMatch) {
                                try {
                                    const fileData = JSON.parse(fileMatch[1]);

                                    openOrUpdateTab(
                                        fileData.name,
                                        fileData.content,
                                        "device",
                                    );

                                    deviceFileBuffer.current = "";
                                } catch (err) {
                                    console.error("JSON_FILE parse error", err);
                                }
                            }
                        }
                    }
                } catch (e) {
                    setTerminalOutput((prev) => prev + "\n[Disconnected]\n");
                    // showToast(
                    //     "Microcontroller disconnected unexpectedly",
                    //     3000,
                    // );
                    // Unexpected disconnect in reader loop
                    showToast(
                        <FormattedMessage
                            {...messages.toastUnexpectedDisconnect}
                        />,
                        3000,
                    );
                } finally {
                    readerRef.current = null;
                    setSerialPort(null);
                    setConnectionStatus("Disconnected");
                }
            })();
        } catch (err) {
            setConnectionStatus("Access denied");
            // showToast("Access denied to Microcontroller", 3000);
            // Access denied
            showToast(
                <FormattedMessage {...messages.toastAccessDenied} />,
                3000,
            );
        }
    };
    const sendTerminalCommand = async (command) => {
        if (!serialPort?.writable) return;
        const writer = serialPort.writable.getWriter();
        await writer.write(new TextEncoder().encode(command + "\r"));
        writer.releaseLock();
        setTerminalOutput((prev) => prev + ">>> " + command + "\n");
    };

    const sendCtrl = async (char) => {
        if (!serialPort?.writable) return;
        const writer = serialPort.writable.getWriter();
        await writer.write(new TextEncoder().encode(char));
        writer.releaseLock();
    };

    const stopExecution = async () => {
        if (!serialPort) return;
        await sendCtrl("\x03"); // Ctrl-C
        setConnectionStatus("Stopped (Ctrl-C)");
        // showToast("Execution stopped (Ctrl-C)", 2000);
        showToast(<FormattedMessage {...messages.toastStopped} />, 2000);
        setTimeout(() => setConnectionStatus("Connected"), 1500);
    };

    const softReset = async () => {
        if (!serialPort) return;
        await sendCtrl("\x04"); // Ctrl-D
        setConnectionStatus("Soft reset sent");
        // showToast("Soft reset sent to Microntroller", 2000);
        showToast(<FormattedMessage {...messages.toastReset} />, 2000);
        setTimeout(() => setConnectionStatus("Connected"), 2000);
    };

    const runCode = async () => {
        if (!serialPort) {
            setConnectionStatus("Not connected");
            // showToast("Cannot run code: Microcontroller not connected", 3000);
            showToast(
                <FormattedMessage {...messages.toastNotConnected} />,
                3000,
            );
            return;
        }
        setConnectionStatus("Running...");
        // showToast("Running code on Microcontroller...", 2000);
        showToast(<FormattedMessage {...messages.toastRunning} />, 2000);
        await sendCtrl("\x03");
        await new Promise((r) => setTimeout(r, 300));
        await sendCtrl("\x01");
        const writer = serialPort.writable.getWriter();
        await writer.write(new TextEncoder().encode(aceCode + "\x04"));
        writer.releaseLock();
        await sendCtrl("\x02");
        setConnectionStatus("Run complete");
        // showToast("Code is running", 2000);
        showToast(<FormattedMessage {...messages.toastRunComplete} />, 2000);
        setTimeout(() => setConnectionStatus("Connected"), 2000);
    };

    // const uploadToMainPy = async () => {
    //     if (!serialPort) {
    //         setConnectionStatus("Not connected");
    //         showToast("Cannot upload: Microcontroller not connected", 3000);
    //         return;
    //     }
    //     setConnectionStatus("Uploading...");
    //     showToast("Uploading code to Microcontroller...", 3000);

    //     await sendCtrl("\x03");
    //     await new Promise((r) => setTimeout(r, 500));
    //     await sendCtrl("\x01");

    //     const writer = serialPort.writable.getWriter();
    //     await writer.write(
    //         new TextEncoder().encode("f = open('main.py','w')\n"),
    //     );

    //     for (let line of aceCode.split("\n")) {
    //         const escaped = line.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
    //         await writer.write(
    //             new TextEncoder().encode(`f.write('${escaped}\\n')\n`),
    //         );
    //     }

    //     await writer.write(new TextEncoder().encode("f.close()\x04"));
    //     writer.releaseLock();

    //     await sendCtrl("\x02");
    //     await new Promise((r) => setTimeout(r, 300));
    //     await sendCtrl("\x04"); // soft reset
    //     setConnectionStatus("Uploaded & restarted");
    //     showToast("Code uploaded and Microcontroller restarted", 3000);
    // };

    //serial

    // ... rest of the component remains the same ...

    // -------------------------------

    // NEW & IMPROVED: Large file upload using raw REPL + binary chunks
    const uploadToMainPy = async () => {
        if (!serialPort) {
            // showToast("Not connected to Microcontroller", 3000);

            return;
        }

        const currentFile = openFiles.find((f) => f.id === activeFile);

        if (!currentFile) {
            return;
        }

        // setConnectionStatus("Uploading main.py...");
        setConnectionStatus(`Uploading ${currentFile.name}...`);
        // showToast("Uploading code to Microcontroller...", 4000);
        showToast(<FormattedMessage {...messages.toastUploading} />, 4000);

        try {
            // 1. Interrupt + enter raw REPL
            await sendCtrl("\x03");
            await sleep(500);
            await sendCtrl("\x01");
            await sleep(200);

            const writer = serialPort.writable.getWriter();

            // 2. Open file + get write handle
            // await writer.write(
            //     new TextEncoder().encode("f=open('main.py','wb')\nw=f.write\n"),
            // );
            await writer.write(
                new TextEncoder().encode(
                    `f=open('${currentFile.name}','wb')\nw=f.write\n`,
                ),
            );

            // 3. Send code in safe 48-byte chunks
            const encoder = new TextEncoder();
            // const data = encoder.encode(aceCode);
            const data = encoder.encode(currentFile.content);
            const chunkSize = 48;
            let uploaded = 0;

            for (let i = 0; i < data.length; i += chunkSize) {
                const chunk = data.slice(i, i + chunkSize);
                const chunkArray = Array.from(chunk);
                const cmd = `w(bytes(${JSON.stringify(chunkArray)}))\n`;
                await writer.write(new TextEncoder().encode(cmd));

                uploaded += chunk.length;
                const progress = Math.round((uploaded / data.length) * 100);
                setConnectionStatus(`Uploading... ${progress}%`);
            }

            // 4. Close file + end raw REPL input
            await writer.write(
                new TextEncoder().encode("f.close()\ndel f,w\n\x04"),
            );
            writer.releaseLock();

            // 5. Exit raw REPL
            await sendCtrl("\x02");
            await sleep(300);

            // 6. Soft reset to run new main.py
            // await sendCtrl("\x04");
            if (
                currentFile.name === "main.py" ||
                currentFile.name === "boot.py"
            ) {
                await sendCtrl("\x04");
            }

            setConnectionStatus("Uploaded & restarted");
            // showToast(
            //     "Code uploaded successfully and Microcontroller restarted!",
            //     4000,
            // );
            // Success
            showToast(
                <FormattedMessage {...messages.toastUploadedSuccess} />,
                4000,
            );
        } catch (err) {
            console.error("Upload failed:", err);
            setConnectionStatus("Upload failed");
            // showToast("Upload failed — try reconnecting", 5000);
            // Error catch block
            showToast(
                <FormattedMessage {...messages.toastUploadFailed} />,
                5000,
            );
        }
    };

    //     const uploadToMainPy = async () => {
    //     const currentFile =
    //         openFiles.find(
    //             f => f.id === activeFile
    //         );

    //     if (!currentFile) {
    //         return;
    //     }

    //     showToast(
    //         <FormattedMessage
    //             {...messages.toastUploading}
    //         />,
    //         3000
    //     );

    //     const success =
    //         await uploadFileToDevice(
    //             currentFile.name,
    //             currentFile.content
    //         );

    //     if (success) {
    //         showToast(
    //             <FormattedMessage
    //                 {...messages.toastUploadedSuccess}
    //             />,
    //             4000
    //         );

    //         setOpenFiles(files =>
    //             files.map(file =>
    //                 file.id === currentFile.id
    //                     ? {
    //                           ...file,
    //                           dirty: false,
    //                       }
    //                     : file
    //             )
    //         );
    //     } else {
    //         showToast(
    //             <FormattedMessage
    //                 {...messages.toastUploadFailed}
    //             />,
    //             4000
    //         );
    //     }
    // };
    //...................................................................................

    useEffect(() => {
        if (props.platform) {
            setPlatform(props.platform);
        }
    }, [props.platform]);

    const tabClassNames = {
        tabs: styles.tabs,
        tab: classNames(tabStyles.reactTabsTab, styles.tab),
        tabList: classNames(tabStyles.reactTabsTabList, styles.tabList),
        tabPanel: classNames(tabStyles.reactTabsTabPanel, styles.tabPanel),
        tabPanelSelected: classNames(
            tabStyles.reactTabsTabPanelSelected,
            styles.isSelected,
        ),
        tabSelected: classNames(
            tabStyles.reactTabsTabSelected,
            styles.isSelected,
        ),
    };

    const onCloseDebugModal = useCallback(() => {
        if (onDebugModalClose) {
            onDebugModalClose();
        }
        onRequestCloseDebugModal();
    }, [onDebugModalClose, onRequestCloseDebugModal]);

    if (isRendererSupported === null) {
        isRendererSupported = Renderer.isSupported();
    }

    return (
        <MediaQuery minWidth={layout.fullSizeMinWidth}>
            {(isFullSize) => {
                const stageSize = resolveStageSize(stageSizeMode, isFullSize);

                return isPlayerOnly ? (
                    <StageWrapper
                        isFullScreen={isFullScreen}
                        isRendererSupported={isRendererSupported}
                        isRtl={isRtl}
                        loading={loading}
                        manuallySaveThumbnails={
                            manuallySaveThumbnails && userOwnsProject
                        }
                        onUpdateProjectThumbnail={onUpdateProjectThumbnail}
                        stageSize={STAGE_SIZE_MODES.large}
                        vm={vm}
                    >
                        {alertsVisible ? (
                            <Alerts className={styles.alertsContainer} />
                        ) : null}
                    </StageWrapper>
                ) : (
                    <Box
                        className={styles.pageWrapper}
                        dir={isRtl ? "rtl" : "ltr"}
                        {...componentProps}
                    >
                        {/* TOAST */}
                        {toast && (
                            <Toast
                                message={toast.message}
                                duration={toast.duration}
                                onClose={() => setToast(null)}
                            />
                        )}
                        {telemetryModalVisible ? (
                            <TelemetryModal
                                isRtl={isRtl}
                                isTelemetryEnabled={isTelemetryEnabled}
                                onCancel={onTelemetryModalCancel}
                                onOptIn={onTelemetryModalOptIn}
                                onOptOut={onTelemetryModalOptOut}
                                onRequestClose={onRequestCloseTelemetryModal}
                                onShowPrivacyPolicy={onShowPrivacyPolicy}
                            />
                        ) : null}
                        {loading ? <Loader /> : null}
                        {isCreating ? (
                            <Loader messageId="gui.loader.creating" />
                        ) : null}
                        {isRendererSupported ? null : (
                            <WebGlModal isRtl={isRtl} />
                        )}
                        {tipsLibraryVisible ? (
                            <TipsLibrary
                                hideTutorialProjects={hideTutorialProjects}
                                onTutorialSelect={onTutorialSelect}
                            />
                        ) : null}
                        {cardsVisible ? <Cards /> : null}
                        {alertsVisible ? (
                            <Alerts className={styles.alertsContainer} />
                        ) : null}
                        {connectionModalVisible ? (
                            <ConnectionModal
                                useExternalPeripheralList={
                                    useExternalPeripheralList
                                }
                                vm={vm}
                            />
                        ) : null}
                        {costumeLibraryVisible ? (
                            <CostumeLibrary
                                vm={vm}
                                onRequestClose={onRequestCloseCostumeLibrary}
                            />
                        ) : null}
                        {
                            <DebugModal
                                isOpen={debugModalVisible}
                                onClose={onCloseDebugModal}
                            />
                        }
                        {backdropLibraryVisible ? (
                            <BackdropLibrary
                                vm={vm}
                                onRequestClose={onRequestCloseBackdropLibrary}
                            />
                        ) : null}
                        <MenuBar
                            accountNavOpen={accountNavOpen}
                            authorId={authorId}
                            authorThumbnailUrl={authorThumbnailUrl}
                            authorUsername={authorUsername}
                            canChangeLanguage={canChangeLanguage}
                            canChangeTheme={canChangeTheme}
                            canCreateCopy={canCreateCopy}
                            canCreateNew={canCreateNew}
                            canEditTitle={canEditTitle}
                            canManageFiles={canManageFiles}
                            canRemix={canRemix}
                            canSave={canSave}
                            canShare={canShare}
                            className={styles.menuBarPosition}
                            enableCommunity={enableCommunity}
                            isShared={isShared}
                            isTotallyNormal={isTotallyNormal}
                            logo={logo}
                            renderLogin={renderLogin}
                            showComingSoon={showComingSoon}
                            onClickAbout={onClickAbout}
                            onClickMyButton={onClickMyButton}
                            onClickLinkButton={onClickLinkButton}
                            //serial
                            // ... all your existing props
                            onClickConnectButton={connectSerial}
                            esp32Status={connectionStatus}
                            esp32Port={serialPort}
                            esp32Run={runCode}
                            esp32Upload={uploadToMainPy}
                            esp32Stop={stopExecution}
                            esp32Reset={softReset}
                            esp32SendCommand={sendTerminalCommand}
                            // ... rest of props

                            //serial
                            onClickAccountNav={onClickAccountNav}
                            onClickLogo={onClickLogo}
                            onCloseAccountNav={onCloseAccountNav}
                            onLogOut={onLogOut}
                            onOpenRegistration={onOpenRegistration}
                            onProjectTelemetryEvent={onProjectTelemetryEvent}
                            onSeeCommunity={onSeeCommunity}
                            onShare={onShare}
                            onStartSelectingFileUpload={
                                onStartSelectingFileUpload
                            }
                            onToggleLoginOpen={onToggleLoginOpen}
                            userOwnsProject={userOwnsProject}
                            username={username}
                            accountMenuOptions={accountMenuOptions}
                        />
                        <Box className={styles.bodyWrapper}>
                            <Box className={styles.flexWrapper}>
                                <Box className={styles.editorWrapper}>
                                    <Tabs
                                        forceRenderTabPanel
                                        className={tabClassNames.tabs}
                                        selectedIndex={activeTabIndex}
                                        selectedTabClassName={
                                            tabClassNames.tabSelected
                                        }
                                        selectedTabPanelClassName={
                                            tabClassNames.tabPanelSelected
                                        }
                                        onSelect={onActivateTab}
                                    >
                                        <TabList
                                            className={tabClassNames.tabList}
                                        >
                                            <Tab className={tabClassNames.tab}>
                                                <img
                                                    draggable={false}
                                                    src={codeIcon}
                                                />
                                                <FormattedMessage
                                                    defaultMessage="Code"
                                                    description="Button to get to the code panel"
                                                    id="gui.gui.codeTab"
                                                />
                                            </Tab>

                                            <Tab className={tabClassNames.tab}>
                                                <img
                                                    draggable={false}
                                                    src={pythonIcon}
                                                />
                                                <FormattedMessage
                                                    defaultMessage="Python"
                                                    description="Button for Python code editor tab"
                                                    id="gui.gui.pythonTab"
                                                />
                                            </Tab>
                                            <Tab className={tabClassNames.tab}>
                                                <img
                                                    draggable={false}
                                                    src={pythonIcon}
                                                />
                                                <FormattedMessage
                                                    defaultMessage="Terminal"
                                                    description="Serial terminal tab"
                                                    id="gui.gui.terminalTab"
                                                />
                                            </Tab>
                                        </TabList>
                                        <TabPanel
                                            className={tabClassNames.tabPanel}
                                        >
                                            <Box
                                                className={styles.blocksWrapper}
                                            >
                                                <Blocks
                                                    key={`${blocksId}/${theme}`}
                                                    canUseCloud={canUseCloud}
                                                    grow={1}
                                                    isVisible={blocksTabVisible}
                                                    options={{
                                                        media: `${basePath}static/${themeMap[theme].blocksMediaFolder}/`,
                                                    }}
                                                    stageSize={stageSize}
                                                    theme={theme}
                                                    vm={vm}
                                                />
                                            </Box>
                                            <Box
                                                className={
                                                    styles.extensionButtonContainer
                                                }
                                            >
                                                <button
                                                    className={
                                                        styles.extensionButton
                                                    }
                                                    title={intl.formatMessage(
                                                        messages.addExtension,
                                                    )}
                                                    onClick={
                                                        onExtensionButtonClick
                                                    }
                                                >
                                                    <img
                                                        className={
                                                            styles.extensionButtonIcon
                                                        }
                                                        draggable={false}
                                                        src={addExtensionIcon}
                                                    />
                                                </button>
                                            </Box>
                                            <Box
                                                className={
                                                    styles.scriptingAreaTitleContainer
                                                }
                                            >
                                                <h3>
                                                    <i>
                                                        <FormattedMessage
                                                            defaultMessage="Scripting Area"
                                                            description="Scripting Area lable"
                                                            id="gui.gui.scriptingarealabel"
                                                        />
                                                    </i>
                                                </h3>
                                            </Box>
                                        </TabPanel>

                                        <TabPanel
                                            className={tabClassNames.tabPanel}
                                        >
                                            <div
                                                style={{
                                                    width: "250px",
                                                    borderRight:
                                                        "1px solid #ddd",
                                                    padding: "10px",
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        gap: "5px",
                                                        marginBottom: "10px",
                                                    }}
                                                >
                                                    <button onClick={newFile}>
                                                        New
                                                    </button>
                                                    <button onClick={newFolder}>
                                                        Folder
                                                    </button>
                                                    <button
                                                        onClick={
                                                            saveCurrentFile
                                                        }
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={
                                                            uploadCurrentTab
                                                        }
                                                    >
                                                        {" "}
                                                        Upload to Device{" "}
                                                    </button>
                                                </div>
                                                <h4>Workspace</h4>
                                                <button onClick={openWorkspace}>
                                                    Open Workspace
                                                </button>
                                                {Object.entries(
                                                    workspaceTree,
                                                ).map(([name, node]) => (
                                                    <TreeNode
                                                        key={name}
                                                        name={name}
                                                        node={node}
                                                        onOpen={
                                                            openWorkspaceFile
                                                        }
                                                        onRename={renameFile}
                                                        onDelete={deleteFile}
                                                    />
                                                ))}

                                                <h4>ESP32 Device</h4>
                                                <button
                                                    onClick={listDeviceFiles}
                                                >
                                                    Refresh Device
                                                </button>
                                                {deviceFiles.map((file) => (
                                                    <div
                                                        key={file.name}
                                                        onClick={() =>
                                                            openDeviceFile(
                                                                file.name,
                                                            )
                                                        }
                                                        style={{
                                                            cursor: "pointer",
                                                            padding: "4px",
                                                        }}
                                                    >
                                                        📄 {file.name}
                                                    </div>
                                                ))}
                                            </div>

                                            <div
                                                style={{
                                                    flex: 1,
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    height: "100%",
                                                }}
                                            >
                                                {/* Tabs */}
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        borderBottom:
                                                            "1px solid #ddd",
                                                        minHeight: "35px",
                                                        flexShrink: 0,

                                                        overflowX: "auto",
                                                        overflowY: "hidden",
                                                        whiteSpace: "nowrap",
                                                    }}
                                                >
                                                    {openFiles.map((file) => {
                                                        const sourceIcon =
                                                            file.source ===
                                                            "device"
                                                                ? "📟"
                                                                : file.source ===
                                                                    "workspace"
                                                                  ? "📁"
                                                                  : "⚙️";

                                                        return (
                                                            <div
                                                                key={file.id}
                                                                onClick={() =>
                                                                    setActiveFile(
                                                                        file.id,
                                                                    )
                                                                }
                                                                style={{
                                                                    display:
                                                                        "flex",
                                                                    alignItems:
                                                                        "center",
                                                                    padding:
                                                                        "8px 12px",
                                                                    cursor: "pointer",
                                                                    background:
                                                                        file.id ===
                                                                        activeFile
                                                                            ? "#fff"
                                                                            : "#f3f3f3",
                                                                    borderRight:
                                                                        "1px solid #ddd",
                                                                }}
                                                            >
                                                                <span
                                                                    style={{
                                                                        marginRight:
                                                                            "6px",
                                                                    }}
                                                                >
                                                                    {sourceIcon}
                                                                </span>
                                                                <span
                                                                    style={{
                                                                        flex: 1,
                                                                    }}
                                                                >
                                                                    {file.name}
                                                                    {file.dirty
                                                                        ? " ●"
                                                                        : ""}
                                                                </span>
                                                                {file.id !==
                                                                    "generated:main.py" && (
                                                                    <button
                                                                        onClick={(
                                                                            e,
                                                                        ) => {
                                                                            e.stopPropagation();
                                                                            closeTab(
                                                                                file.id,
                                                                            );
                                                                        }}
                                                                        style={{
                                                                            border: "none",
                                                                            background:
                                                                                "transparent",
                                                                            cursor: "pointer",
                                                                            marginLeft:
                                                                                "8px",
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
                                                <div
                                                    style={{
                                                        flex: 1,
                                                        minHeight: 0,
                                                    }}
                                                >
                                                    {/* <AceTab
                                                        key={`${currentFile?.id}-${currentFile?.dirty}-${currentFile?.content?.length}`}
                                                        code={
                                                            currentFile?.content ||
                                                            ""
                                                        }
                                                        onCodeChange={
                                                            handleAceCodeChange
                                                        }
                                                    /> */}
                                                    <AceTab
                                                        key={currentFile?.id}
                                                        code={
                                                            currentFile?.content ||
                                                            ""
                                                        }
                                                        onCodeChange={
                                                            handleAceCodeChange
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        </TabPanel>

                                        {/* ADD THIS NEW TABPANEL */}
                                        <TabPanel
                                            className={tabClassNames.tabPanel}
                                        >
                                            <Box
                                                className={
                                                    styles.terminalWrapper
                                                }
                                            >
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        flexDirection: "column",
                                                        height: "84vh", // terminal height
                                                        background: "#1e1e1e",
                                                        borderTop:
                                                            "1px solid #333",
                                                        borderRadius: "12px",
                                                        padding: "8px",
                                                        boxSizing: "border-box",
                                                        fontFamily:
                                                            "Consolas, monospace",
                                                    }}
                                                >
                                                    {/* ------ TERMINAL OUTPUT ------ */}
                                                    <div
                                                        style={{
                                                            flex: 1,
                                                            background:
                                                                "#0c0c0c",
                                                            color: "#cccccc",
                                                            padding: "10px",
                                                            borderRadius: "4px",
                                                            border: "1px solid #3c3c3c",
                                                            overflowY: "auto", // <--- scrolling inside
                                                            whiteSpace:
                                                                "pre-wrap",
                                                            wordBreak:
                                                                "break-word",
                                                            fontSize: "13px",
                                                            lineHeight: "1.4",
                                                        }}
                                                    >
                                                        {terminalOutput}
                                                        <div
                                                            ref={terminalEndRef}
                                                        ></div>
                                                    </div>

                                                    {/* ------ TERMINAL INPUT BAR ------ */}
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            alignItems:
                                                                "center",
                                                            marginTop: "8px",
                                                            padding: "6px 10px",
                                                            background:
                                                                "#1e1e1e",
                                                            borderRadius: "4px",
                                                            border: "1px solid #3c3c3c",
                                                        }}
                                                    >
                                                        <span
                                                            style={{
                                                                color: "#4ec9b0",
                                                                marginRight:
                                                                    "6px",
                                                            }}
                                                        >
                                                            ▶
                                                        </span>

                                                        <input
                                                            type="text"
                                                            placeholder="Type a command…"
                                                            style={{
                                                                flex: 1,
                                                                background:
                                                                    "transparent",
                                                                border: "none",
                                                                outline: "none",
                                                                color: "#dcdcaa",
                                                                fontFamily:
                                                                    "Consolas, monospace",
                                                                fontSize:
                                                                    "13px",
                                                            }}
                                                            onKeyDown={(e) => {
                                                                if (
                                                                    e.key ===
                                                                    "Enter"
                                                                ) {
                                                                    const cmd =
                                                                        e.target
                                                                            .value;
                                                                    sendTerminalCommand(
                                                                        cmd,
                                                                    );
                                                                    e.target.value =
                                                                        "";
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            </Box>
                                        </TabPanel>
                                    </Tabs>
                                    {backpackVisible ? (
                                        <Backpack host={backpackHost} />
                                    ) : null}
                                </Box>
                            </Box>
                        </Box>
                        <DragLayer />
                    </Box>
                );
            }}
        </MediaQuery>
    );
};

GUIComponent.propTypes = {
    accountNavOpen: PropTypes.bool,
    accountMenuOptions: AccountMenuOptionsPropTypes,
    activeTabIndex: PropTypes.number,
    authorId: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]), // can be false
    authorThumbnailUrl: PropTypes.string,
    authorUsername: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]), // can be false
    backdropLibraryVisible: PropTypes.bool,
    backpackHost: PropTypes.string,
    backpackVisible: PropTypes.bool,
    basePath: PropTypes.string,
    blocksTabVisible: PropTypes.bool,
    blocksId: PropTypes.string,
    canChangeLanguage: PropTypes.bool,
    canChangeTheme: PropTypes.bool,
    canCreateCopy: PropTypes.bool,
    canCreateNew: PropTypes.bool,
    canEditTitle: PropTypes.bool,
    canManageFiles: PropTypes.bool,
    canRemix: PropTypes.bool,
    canSave: PropTypes.bool,
    canShare: PropTypes.bool,
    canUseCloud: PropTypes.bool,
    cardsVisible: PropTypes.bool,
    children: PropTypes.node,
    costumeLibraryVisible: PropTypes.bool,
    costumesTabVisible: PropTypes.bool,
    debugModalVisible: PropTypes.bool,
    onDebugModalClose: PropTypes.func,
    onTutorialSelect: PropTypes.func,
    enableCommunity: PropTypes.bool,
    intl: intlShape.isRequired,
    isCreating: PropTypes.bool,
    isFullScreen: PropTypes.bool,
    isPlayerOnly: PropTypes.bool,
    isRtl: PropTypes.bool,
    isShared: PropTypes.bool,
    isTotallyNormal: PropTypes.bool,
    loading: PropTypes.bool,
    logo: PropTypes.string,
    manuallySaveThumbnails: PropTypes.bool,
    onActivateCostumesTab: PropTypes.func,
    onActivateSoundsTab: PropTypes.func,
    onActivateTab: PropTypes.func,
    onClickAccountNav: PropTypes.func,
    onClickLogo: PropTypes.func,
    onCloseAccountNav: PropTypes.func,
    onExtensionButtonClick: PropTypes.func,
    onLogOut: PropTypes.func,
    onNewSpriteClick: PropTypes.func,
    onNewLibraryCostumeClick: PropTypes.func,
    onOpenRegistration: PropTypes.func,
    onRequestCloseBackdropLibrary: PropTypes.func,
    onRequestCloseCostumeLibrary: PropTypes.func,
    onRequestCloseDebugModal: PropTypes.func,
    onRequestCloseTelemetryModal: PropTypes.func,
    onSeeCommunity: PropTypes.func,
    onShare: PropTypes.func,
    onShowPrivacyPolicy: PropTypes.func,
    onStartSelectingFileUpload: PropTypes.func,
    onTabSelect: PropTypes.func,
    onTelemetryModalCancel: PropTypes.func,
    onTelemetryModalOptIn: PropTypes.func,
    onTelemetryModalOptOut: PropTypes.func,
    onToggleLoginOpen: PropTypes.func,
    onUpdateProjectThumbnail: PropTypes.func,
    platform: PropTypes.oneOf(Object.keys(PLATFORM)),
    renderLogin: PropTypes.func,
    showComingSoon: PropTypes.bool,
    soundsTabVisible: PropTypes.bool,
    stageSizeMode: PropTypes.oneOf(Object.keys(STAGE_SIZE_MODES)),
    setPlatform: PropTypes.func,
    targetIsStage: PropTypes.bool,
    telemetryModalVisible: PropTypes.bool,
    theme: PropTypes.string,
    tipsLibraryVisible: PropTypes.bool,
    useExternalPeripheralList: PropTypes.bool, // true for CDM, false for normal Scratch Link
    username: PropTypes.string,
    userOwnsProject: PropTypes.bool,
    hideTutorialProjects: PropTypes.bool,
    vm: PropTypes.instanceOf(VM).isRequired,
};

GUIComponent.defaultProps = {
    backpackHost: null,
    backpackVisible: false,
    basePath: "./",
    blocksId: "original",
    canChangeLanguage: true,
    canChangeTheme: false,
    canCreateNew: true,
    canEditTitle: false,
    canManageFiles: true,
    canRemix: false,
    canSave: false,
    canCreateCopy: false,
    canShare: false,
    canUseCloud: false,
    enableCommunity: false,
    isCreating: false,
    isShared: false,
    isTotallyNormal: false,
    loading: false,
    showComingSoon: false,
    stageSizeMode: STAGE_SIZE_MODES.large,
    useExternalPeripheralList: false,
};

const mapStateToProps = (state) => ({
    // This is the button's mode, as opposed to the actual current state
    blocksId: state.scratchGui.timeTravel.year.toString(),
    stageSizeMode: state.scratchGui.stageSize.stageSize,
    theme: state.scratchGui.theme.theme,
});

const mapDispatchToProps = (dispatch) => ({
    setPlatform: (platform) => dispatch(setPlatform(platform)),
});

export default injectIntl(
    connect(mapStateToProps, mapDispatchToProps)(GUIComponent),
);

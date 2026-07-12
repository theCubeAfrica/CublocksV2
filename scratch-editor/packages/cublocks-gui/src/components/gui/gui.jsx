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

import useWorkspaceManager from "./workspace/useWorkspaceManager.js";
import WorkspacePanel from "./workspace/WorkspacePanel";

import useTabManager from "./hooks/useTabManager";

import useDeviceManager from "./hooks/useDeviceManager";
import useSerialManager from "./hooks/useSerialManager";
import PythonEditorPanel from "../python/PythonEditorPanel";

import TerminalPanel from "../python/TerminalPanel";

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
    const [executionOutput, setExecutionOutput] = useState([]);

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

    const {
        openFiles,
        activeFile,
        currentFile,
        setActiveFile,
        openOrUpdateTab,
        closeTab,
        handleAceCodeChange,
        updateGeneratedCode,
        updateFileKernel,
        setOpenFiles,
    } = useTabManager(generatedPythonCode);

    const {
        workspaceHandle, // <-- ADD THIS

        workspaceTree,
        openWorkspace,

        createFile,
        createFolder,

        createRootFile,
        createRootFolder,

        createFileInFolder,
        createFolderInFolder,

        openWorkspaceFile,
        renameNode,
        deleteNode,
    } = useWorkspaceManager(openOrUpdateTab);

    const newFile = async () => {
        const name = prompt("File name");
        if (!name) return;

        const file = await createFile(name);

        if (file) {
            openWorkspaceFile(file);
        }
    };

    const newFolder = async () => {
        const name = prompt("Folder name");
        if (!name) return;

        await createFolder(name);
    };

    const {
        terminalOutput,
        terminalEndRef,
        serialPort,
        connectionStatus,
        setConnectionStatus,
        connectSerial,
        sendTerminalCommand,
        stopExecution,
        softReset,
    } = useSerialManager({
        currentFile,
        showToast,
        messages,
    });

    const {
        deviceFiles,
        listDeviceFiles,
        openDeviceFile,
        uploadFileToDevice,
        expandDeviceFolder,
        renameDeviceNode,
        deleteDeviceNode,
        createDeviceFolder,
        createDeviceFile,
        expandedFolders,
        toggleDeviceFolder,
    } = useDeviceManager({
        setConnectionStatus,
        openOrUpdateTab,
    });

    useEffect(() => {
        updateGeneratedCode(generatedPythonCode);
    }, [generatedPythonCode]);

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
        if (!file) return;

        if (file.source === "device") {
            await uploadFileToDevice(file.name, file.content);
            showToast(
                <FormattedMessage {...messages.toastUploadedSuccess} />,
                3000,
            );
            return;
        }

        if (!file.handle) return;

        try {
            const writable = await file.handle.createWritable();
            await writable.write(file.content);
            await writable.close();

            setOpenFiles((files) =>
                files.map((f) =>
                    f.id === activeFile ? { ...f, dirty: false } : f,
                ),
            );
        } catch (err) {
            console.error(err);
        }
    };

    const uploadCurrentTab = async () => {
        const file = openFiles.find((f) => f.id === activeFile);
        if (!file) return;
        await uploadFileToDevice(file.name, file.content);
    };

    const runCurrentFile = async () => {
        if (!currentFile) return;

        if (!currentFile.content?.trim()) {
            setExecutionOutput(["Nothing to run"]);
            return;
        }

        try {
            setExecutionOutput(["Running..."]);

            const { default: kernelManager } = await import(
                "../../core/kernel/kernelInstance"
            );

            await kernelManager.switchKernel(
                currentFile.kernel || "micropython",
            );

            const result = await kernelManager.execute(currentFile.content);

            console.log("Kernel Result:", result);

            // Plain string result
            if (typeof result === "string") {
                setExecutionOutput((prev) => [
                    ...prev,
                    result,
                    "Execution finished",
                ]);
                return;
            }

            // Structured result (Pyodide / future kernels)
            if (result && typeof result === "object") {
                const outputLines = [];

                if (result.stdout?.length) {
                    outputLines.push(...result.stdout);
                }

                if (result.stderr?.length) {
                    outputLines.push(
                        ...result.stderr.map((line) => `ERROR: ${line}`),
                    );
                }

                if (result.success === false) {
                    outputLines.push(
                        `ERROR: ${result.error || "Execution failed"}`,
                    );
                } else {
                    outputLines.push("Execution finished");
                }

                setExecutionOutput(outputLines);
                return;
            }

            // Empty result
            setExecutionOutput((prev) => [...prev, "Execution finished"]);
        } catch (error) {
            console.error(error);

            setExecutionOutput([
                "Running...",
                `ERROR: ${error.message || "Execution failed"}`,
            ]);
        }
    };

    //bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb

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
                            esp32Run={runCurrentFile}
                            esp32Upload={uploadCurrentTab}
                            esp32Stop={stopExecution}
                            stopExecution={stopExecution}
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
                                            <PythonEditorPanel
                                                workspaceHandle={
                                                    workspaceHandle
                                                }
                                                workspaceTree={workspaceTree}
                                                openWorkspace={openWorkspace}
                                                newFile={newFile}
                                                newFolder={newFolder}
                                                saveCurrentFile={
                                                    saveCurrentFile
                                                }
                                                uploadCurrentTab={
                                                    uploadCurrentTab
                                                }
                                                openWorkspaceFile={
                                                    openWorkspaceFile
                                                }
                                                renameNode={renameNode}
                                                deleteNode={deleteNode}
                                                createFileInFolder={
                                                    createFileInFolder
                                                }
                                                createFolderInFolder={
                                                    createFolderInFolder
                                                }
                                                deviceFiles={deviceFiles}
                                                listDeviceFiles={
                                                    listDeviceFiles
                                                }
                                                openDeviceFile={openDeviceFile}
                                                openFiles={openFiles}
                                                activeFile={activeFile}
                                                setActiveFile={setActiveFile}
                                                closeTab={closeTab}
                                                currentFile={currentFile}
                                                handleAceCodeChange={
                                                    handleAceCodeChange
                                                }
                                                runCurrentFile={runCurrentFile}
                                                connectionStatus={
                                                    connectionStatus
                                                }
                                                stopExecution={stopExecution}
                                                updateFileKernel={
                                                    updateFileKernel
                                                }
                                                executionOutput={
                                                    executionOutput
                                                }
                                                expandDeviceFolder={
                                                    expandDeviceFolder
                                                }
                                                renameDeviceNode={
                                                    renameDeviceNode
                                                }
                                                deleteDeviceNode={
                                                    deleteDeviceNode
                                                }
                                                createDeviceFolder={
                                                    createDeviceFolder
                                                }
                                                createDeviceFile={
                                                    createDeviceFile
                                                }
                                                expandedFolders={
                                                    expandedFolders
                                                }
                                                toggleDeviceFolder={
                                                    toggleDeviceFolder
                                                }
                                                createRootFile={createRootFile}
                                                createRootFolder={
                                                    createRootFolder
                                                }
                                            />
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
                                                <TerminalPanel
                                                    terminalOutput={
                                                        terminalOutput
                                                    }
                                                    terminalEndRef={
                                                        terminalEndRef
                                                    }
                                                    sendTerminalCommand={
                                                        sendTerminalCommand
                                                    }
                                                />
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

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
import costumesIcon from "./icon--costumes.svg";
import soundsIcon from "./icon--sounds.svg";
import DebugModal from "../debug-modal/debug-modal.jsx";
import { setPlatform } from "../../reducers/platform.js";
import { PLATFORM } from "../../lib/platform.js";

import AceTab from "../AceTab/AceTab.jsx";

const messages = defineMessages({
    addExtension: {
        id: "gui.gui.addExtension",
        description: "Button to add an extension in the target pane",
        defaultMessage: "Add Extension",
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
    // // Add this here, alongside useEffect
    // const [aceCode, setAceCode] = React.useState("# Start coding in Python\n");
    // const handleAceCodeChange = (newCode) => {
    //     setAceCode(newCode); // update state
    //     console.log("Updated Python code:", newCode); // log to console
    // };

    // -------------------------------
    // Add state hooks here
    const [generatedPythonCode, setGeneratedPythonCode] = useState(
        "# Generated from blocks\n",
    );
    const [aceCode, setAceCode] = useState("# Start coding in Python\n");
    const blockListenerRef = useRef(null);

    // Function to convert blocks to Python using Scratch VM's method
    const blocksToPython = useCallback(() => {
        if (!vm || !vm.runtime) return "";

        try {
            // Method 1: Use Scratch VM's sequencer to generate code
            // This is more reliable than trying to access blocks directly
            const targets = vm.runtime.targets;
            let pythonCode = "# Generated from Scratch blocks\n\n";

            // Process each sprite/target
            targets.forEach((target) => {
                if (target.isStage) {
                    pythonCode += "# Stage scripts\n";
                } else {
                    pythonCode += `# Sprite: ${target.getName()}\n`;
                }

                // Get all scripts/blocks for this target
                const scripts = target.blocks._blocks;
                Object.keys(scripts).forEach((blockId) => {
                    const block = scripts[blockId];
                    if (!block.parent && block.opcode) {
                        // This is a top-level block (event block)
                        pythonCode += convertBlockToPython(
                            block,
                            target.blocks,
                        );
                    }
                });

                pythonCode += "\n";
            });

            return pythonCode || "# No blocks to convert\n";
        } catch (error) {
            console.error("Error converting blocks to Python:", error);
            return "# Error converting blocks\n";
        }
    }, [vm]);

    // Helper function to convert a single block to Python
    const convertBlockToPython = (block, blocks) => {
        if (!block || !block.opcode) return "";

        let pythonLine = "";

        // Map Scratch opcodes to Python
        switch (block.opcode) {
            case "event_whenflagclicked":
                pythonLine = "when flag clicked:\n";
                break;
            case "motion_movesteps":
                const steps = block.fields?.STEPS?.value || 10;
                pythonLine = `    move(${steps})\n`;
                break;
            case "motion_turnright":
                const degrees = block.fields?.DEGREES?.value || 15;
                pythonLine = `    turn_right(${degrees})\n`;
                break;
            case "motion_turnleft":
                const degreesLeft = block.fields?.DEGREES?.value || 15;
                pythonLine = `    turn_left(${degreesLeft})\n`;
                break;
            case "looks_say":
                const message = block.fields?.MESSAGE?.value || "Hello!";
                pythonLine = `    say("${message}")\n`;
                break;
            case "looks_sayforsecs":
                const sayMsg = block.fields?.MESSAGE?.value || "Hello!";
                const secs = block.inputs?.SECONDS?.block || 2;
                const secsValue = getInputValue(secs, blocks);
                pythonLine = `    say("${sayMsg}", ${secsValue})\n`;
                break;
            case "control_wait":
                const waitSecs = block.inputs?.DURATION?.block;
                const waitValue = waitSecs
                    ? getInputValue(waitSecs, blocks)
                    : 1;
                pythonLine = `    wait(${waitValue})\n`;
                break;
            case "control_repeat":
                const times = block.inputs?.TIMES?.block;
                const repeatValue = times ? getInputValue(times, blocks) : 10;
                pythonLine = `    repeat ${repeatValue} times:\n`;
                // Process inner blocks
                const innerBlock = block.inputs?.SUBSTACK?.block;
                if (innerBlock) {
                    pythonLine += processBlockChain(innerBlock, blocks, 2);
                }
                break;
            default:
                pythonLine = `    # ${block.opcode} block\n`;
        }

        return pythonLine;
    };

    // Helper to get input value from a block
    const getInputValue = (blockId, blocks) => {
        if (!blockId) return "0";
        const block = blocks.getBlock(blockId);
        if (!block) return "0";

        // Check for fields first (static values)
        if (block.fields) {
            const fieldNames = Object.keys(block.fields);
            if (fieldNames.length > 0) {
                return block.fields[fieldNames[0]]?.value || "0";
            }
        }

        // Check for value inputs
        if (block.opcode === "math_number") {
            return block.fields?.NUM?.value || "0";
        }

        return "0";
    };

    // Process a chain of blocks
    const processBlockChain = (startBlockId, blocks, indentLevel = 1) => {
        let result = "";
        let currentBlockId = startBlockId;

        while (currentBlockId) {
            const block = blocks.getBlock(currentBlockId);
            if (!block) break;

            // Add indentation
            const indent = "    ".repeat(indentLevel);
            result +=
                indent + convertBlockToPython(block, blocks).trim() + "\n";

            // Get next block in chain
            currentBlockId = block.next;
        }

        return result;
    };

    // Listen to workspace changes using Scratch VM events
    useEffect(() => {
        if (!vm) return;

        const updatePythonFromBlocks = () => {
            const newPythonCode = blocksToPython();
            setGeneratedPythonCode(newPythonCode);
            // Update aceCode only if user isn't actively typing
            setAceCode((prevCode) => {
                // Only update if the code is significantly different
                // This prevents overwriting user edits
                if (
                    prevCode === "# Start coding in Python\n" ||
                    prevCode.startsWith("# Generated from blocks") ||
                    prevCode === newPythonCode
                ) {
                    return newPythonCode;
                }
                return prevCode;
            });
        };

        // Listen to VM events for block changes
        const vmListeners = [
            "BLOCK_DRAG_UPDATE",
            "BLOCK_DRAG_END",
            "BLOCK_CREATE",
            "BLOCK_DELETE",
            "BLOCK_CHANGE",
            "PROJECT_LOADED",
        ];

        vmListeners.forEach((eventName) => {
            vm.runtime.on(eventName, updatePythonFromBlocks);
        });

        // Also listen to workspace changes directly if Blockly is available
        if (typeof Blockly !== "undefined") {
            const workspace = Blockly.getMainWorkspace();
            if (workspace) {
                const workspaceChangeListener = () => {
                    // Debounce the update to prevent too frequent updates
                    clearTimeout(blockListenerRef.current);
                    blockListenerRef.current = setTimeout(
                        updatePythonFromBlocks,
                        100,
                    );
                };

                workspace.addChangeListener(workspaceChangeListener);
                blockListenerRef.current = workspaceChangeListener;
            }
        }

        // Initial conversion
        updatePythonFromBlocks();

        // Cleanup
        return () => {
            // Remove VM listeners
            vmListeners.forEach((eventName) => {
                vm.runtime.off(eventName, updatePythonFromBlocks);
            });

            // Remove workspace listener
            if (typeof Blockly !== "undefined" && blockListenerRef.current) {
                const workspace = Blockly.getMainWorkspace();
                if (workspace) {
                    workspace.removeChangeListener(blockListenerRef.current);
                }
            }

            // Clear any pending timeout
            if (blockListenerRef.current?.timeoutId) {
                clearTimeout(blockListenerRef.current.timeoutId);
            }
        };
    }, [vm, blocksToPython]);

    const handleAceCodeChange = (newCode) => {
        setAceCode(newCode);
        console.log("Updated Python code:", newCode);
    };

    // ... rest of the component remains the same ...

    // -------------------------------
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
                                            {/* 
                                            <Tab
                                                className={tabClassNames.tab}
                                                onClick={onActivateCostumesTab}
                                            >
                                                <img
                                                    draggable={false}
                                                    src={costumesIcon}
                                                />
                                                {targetIsStage ? (
                                                    <FormattedMessage
                                                        defaultMessage="Backdrops"
                                                        description="Button to get to the backdrops panel"
                                                        id="gui.gui.backdropsTab"
                                                    />
                                                ) : (
                                                    <FormattedMessage
                                                        defaultMessage="Costumes"
                                                        description="Button to get to the costumes panel"
                                                        id="gui.gui.costumesTab"
                                                    />
                                                )}
                                            </Tab> */}
                                            {/* <Tab
                                                className={tabClassNames.tab}
                                                onClick={onActivateSoundsTab}
                                            >
                                                <img
                                                    draggable={false}
                                                    src={soundsIcon}
                                                />
                                                <FormattedMessage
                                                    defaultMessage="Sounds"
                                                    description="Button to get to the sounds panel"
                                                    id="gui.gui.soundsTab"
                                                />
                                            </Tab> */}
                                            <Tab className={tabClassNames.tab}>
                                                <img
                                                    draggable={false}
                                                    src={codeIcon}
                                                />
                                                <FormattedMessage
                                                    defaultMessage="Python"
                                                    description="Button for Python code editor tab"
                                                    id="gui.gui.pythonTab"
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
                                                    <i>Scripting Area</i>
                                                </h3>
                                            </Box>

                                            {/* <Box className={styles.watermark}>
                                                <Watermark />
                                            </Box> */}
                                        </TabPanel>
                                        {/* <TabPanel
                                            className={tabClassNames.tabPanel}
                                        >
                                            {costumesTabVisible ? (
                                                <CostumeTab
                                                    vm={vm}
                                                    onNewLibraryBackdropClick={
                                                        onNewLibraryBackdropClick
                                                    }
                                                    onNewLibraryCostumeClick={
                                                        onNewLibraryCostumeClick
                                                    }
                                                />
                                            ) : null}
                                        </TabPanel> */}
                                        {/* <TabPanel
                                            className={tabClassNames.tabPanel}
                                        >
                                            {soundsTabVisible ? (
                                                <SoundTab vm={vm} />
                                            ) : null}
                                        </TabPanel> */}
                                        <TabPanel
                                            className={tabClassNames.tabPanel}
                                        >
                                            <AceTab
                                                initialCode={aceCode}
                                                onCodeChange={
                                                    handleAceCodeChange
                                                }
                                                generatedCode={
                                                    generatedPythonCode
                                                }
                                            />
                                        </TabPanel>
                                    </Tabs>
                                    {backpackVisible ? (
                                        <Backpack host={backpackHost} />
                                    ) : null}
                                </Box>
                                {/* 
                                <Box
                                    className={classNames(
                                        styles.stageAndTargetWrapper,
                                        styles[stageSize],
                                    )}
                                >
                                     <StageWrapper
                                        isFullScreen={isFullScreen}
                                        isRendererSupported={
                                            isRendererSupported
                                        }
                                        isRtl={isRtl}
                                        stageSize={stageSize}
                                        vm={vm}
                                    /> 
                                     <Box className={styles.targetWrapper}>
                                        <TargetPane
                                            stageSize={stageSize}
                                            vm={vm}
                                            onNewSpriteClick={onNewSpriteClick}
                                            onNewBackdropClick={
                                                onNewLibraryBackdropClick
                                            }
                                        />
                                    </Box> 
                                </Box> */}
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

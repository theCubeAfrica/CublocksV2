import { ipcRenderer } from "electron";
import bindAll from "lodash.bindall";
import omit from "lodash.omit";
import PropTypes from "prop-types";
import React from "react";
import { connect } from "react-redux";

import {
    GUIComponent,
    LoadingStates,
    onFetchedProjectData,
    onLoadedProject,
    defaultProjectId,
    requestNewProject,
    requestProjectUpload,
    setProjectId,
    openLoadingProject,
    closeLoadingProject,
    openTelemetryModal,
} from "@scratch/scratch-gui";

import ElectronStorageHelper from "../common/ElectronStorageHelper";
import showPrivacyPolicy from "./showPrivacyPolicy";

// Redux locale action (no direct import needed)
const SELECT_LOCALE = "scratch-gui/locales/SELECT_LOCALE";

const ScratchDesktopGUIHOC = function (WrappedComponent) {
    class ScratchDesktopGUIComponent extends React.Component {
        constructor(props) {
            super(props);
            bindAll(this, [
                "handleProjectTelemetryEvent",
                "handleSetTitleFromSave",
                "handleStorageInit",
                "handleUpdateProjectTitle",
                "loadSavedLocale",
            ]);

            this.state = {
                projectTitle: null,
                localeReady: false,
            };

            // 🚫 DO NOT start loading here anymore
        }

        async componentDidMount() {
            ipcRenderer.on("setTitleFromSave", this.handleSetTitleFromSave);

            // 1️⃣ Load locale first
            await this.loadSavedLocale();

            // 2️⃣ Start Scratch loading lifecycle AFTER locale
            this.props.onLoadingStarted();

            // 3️⃣ Handle initial project load
            const initialProjectData = await ipcRenderer.invoke(
                "get-initial-project-data"
            );

            const hasInitialProject =
                initialProjectData && initialProjectData.length > 0;

            this.props.onHasInitialProject(
                hasInitialProject,
                this.props.loadingState
            );

            if (!hasInitialProject) {
                this.props.onLoadingCompleted();
                return;
            }

            this.props.vm.loadProject(initialProjectData).then(
                () => {
                    this.props.onLoadingCompleted();
                    this.props.onLoadedProject(
                        this.props.loadingState,
                        true
                    );
                },
                (e) => {
                    this.props.onLoadingCompleted();
                    this.props.onLoadedProject(
                        this.props.loadingState,
                        false
                    );

                    ipcRenderer.send("show-error-dialog", {
                        title: "Failed to load project",
                        message: "Invalid or corrupt project file.",
                        detail: e.message,
                    });

                    this.props.onHasInitialProject(
                        false,
                        this.props.loadingState
                    );
                    this.props.onRequestNewProject();
                }
            );
        }

        componentWillUnmount() {
            ipcRenderer.removeListener(
                "setTitleFromSave",
                this.handleSetTitleFromSave
            );
        }

        async loadSavedLocale() {
            try {
                const savedLocale = await ipcRenderer.invoke("get-locale");

                this.props.dispatch({
                    type: SELECT_LOCALE,
                    locale: savedLocale || "en",
                });
            } catch (err) {
                console.warn(
                    "Failed to load saved locale, defaulting to English",
                    err
                );
                this.props.dispatch({
                    type: SELECT_LOCALE,
                    locale: "en",
                });
            }

            // Allow GUI to render
            this.setState({ localeReady: true });
        }

        handleClickAbout() {
            ipcRenderer.send("open-about-window");
        }

        handleClickMyButton() {
            ipcRenderer.send("go-to", "splash");
        }

        handleProjectTelemetryEvent(event, metadata) {
            ipcRenderer.send(event, metadata);
        }

        handleSetTitleFromSave(event, args) {
            this.handleUpdateProjectTitle(args.title);
        }

        handleStorageInit(storageInstance) {
            storageInstance.addHelper(
                new ElectronStorageHelper(storageInstance)
            );
        }

        handleUpdateProjectTitle(newTitle) {
            this.setState({ projectTitle: newTitle });
        }

        render() {
            // 🚧 Block render until locale is ready
            if (!this.state.localeReady) {
                return null;
            }

            const childProps = omit(
                this.props,
                Object.keys(ScratchDesktopGUIComponent.propTypes)
            );

            return (
                <WrappedComponent
                    canEditTitle
                    canModifyCloudData={false}
                    canSave={false}
                    onClickAbout={[
                        { title: "About", onClick: this.handleClickAbout },
                        {
                            title: "Privacy Policy",
                            onClick: showPrivacyPolicy,
                        },
                        {
                            title: "Data Settings",
                            onClick:
                                this.props.onTelemetrySettingsClicked,
                        },
                    ]}
                    onClickMyButton={this.handleClickMyButton}
                    onProjectTelemetryEvent={
                        this.handleProjectTelemetryEvent
                    }
                    onStorageInit={this.handleStorageInit}
                    onUpdateProjectTitle={
                        this.handleUpdateProjectTitle
                    }
                    platform="DESKTOP"
                    projectTitle={this.state.projectTitle}
                    {...childProps}
                />
            );
        }
    }

    ScratchDesktopGUIComponent.propTypes = {
        loadingState: PropTypes.oneOf(
            Object.values(LoadingStates)
        ),
        onHasInitialProject: PropTypes.func,
        onLoadedProject: PropTypes.func,
        onLoadingCompleted: PropTypes.func,
        onLoadingStarted: PropTypes.func,
        onRequestNewProject: PropTypes.func,
        onTelemetrySettingsClicked: PropTypes.func,
        dispatch: PropTypes.func.isRequired,
        vm: PropTypes.shape({
            loadProject: PropTypes.func,
        }),
    };

    const mapStateToProps = (state) => ({
        loadingState:
            state.scratchGui.projectState.loadingState,
        vm: state.scratchGui.vm,
    });

    const mapDispatchToProps = (dispatch) => ({
        onLoadingStarted: () =>
            dispatch(openLoadingProject()),
        onLoadingCompleted: () =>
            dispatch(closeLoadingProject()),
        onHasInitialProject: (
            hasInitialProject,
            loadingState
        ) => {
            if (hasInitialProject) {
                return dispatch(
                    requestProjectUpload(loadingState)
                );
            }
            return dispatch(setProjectId(defaultProjectId));
        },
        onFetchedInitialProjectData: (
            projectData,
            loadingState
        ) =>
            dispatch(
                onFetchedProjectData(
                    projectData,
                    loadingState
                )
            ),
        onLoadedProject: (
            loadingState,
            loadSuccess
        ) =>
            dispatch(
                onLoadedProject(
                    loadingState,
                    false,
                    loadSuccess
                )
            ),
        onRequestNewProject: () =>
            dispatch(requestNewProject(false)),
        onTelemetrySettingsClicked: () =>
            dispatch(openTelemetryModal()),
        dispatch,
    });

    return connect(
        mapStateToProps,
        mapDispatchToProps
    )(ScratchDesktopGUIComponent);
};

export default ScratchDesktopGUIHOC;

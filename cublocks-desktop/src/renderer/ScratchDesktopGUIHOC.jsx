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

// Redux locale action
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
                "handleClickAbout",
                "handleClickMyButton",
                "handleClickAiButton",
            ]);

            this.state = {
                projectTitle: null,
                localeReady: false,
                currentLocale: "en", // ← NEW: store the locale for our own translations
            };
        }

        async componentDidMount() {
            ipcRenderer.on("setTitleFromSave", this.handleSetTitleFromSave);

            // Load locale first – this also sets the Redux locale for Scratch GUI
            await this.loadSavedLocale();

            // Start Scratch loading lifecycle after locale is ready
            this.props.onLoadingStarted();

            // Handle initial project (if opened via file association)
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
                    this.props.onLoadedProject(this.props.loadingState, true);
                },
                (e) => {
                    this.props.onLoadingCompleted();
                    this.props.onLoadedProject(this.props.loadingState, false);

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
            let savedLocale = "en";

            try {
                savedLocale = await ipcRenderer.invoke("get-locale");
            } catch (err) {
                console.warn(
                    "Failed to load saved locale, defaulting to English",
                    err
                );
            }

            // Set locale in Scratch GUI's Redux store (triggers built-in translations)
            this.props.dispatch({
                type: SELECT_LOCALE,
                locale: savedLocale,
            });

            // Store it locally for our custom menu items
            this.setState({
                localeReady: true,
                currentLocale: savedLocale,
            });
        }

        handleClickAbout() {
            ipcRenderer.send("open-about-window");
        }

        handleClickMyButton() {
            ipcRenderer.send("go-to", "splash");
        }
        

        handleClickAiButton() {
            ipcRenderer.send("open-ai-window");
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
            // Prevent flash of English text
            if (!this.state.localeReady) {
                return null;
            }

            const { currentLocale } = this.state;
            const isSwahili = currentLocale.startsWith("sw");

            // Custom translations for the About menu items
            const aboutTitle = isSwahili ? "Kuhusu" : "About";
            const privacyTitle = isSwahili
                ? "Sera ya Faragha"
                : "Privacy Policy";
            const dataSettingsTitle = isSwahili
                ? "Mipangilio ya Data"
                : "Data Settings";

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
                        {
                            title: aboutTitle,
                            onClick: this.handleClickAbout,
                        },
                        {
                            title: privacyTitle,
                            onClick: showPrivacyPolicy,
                        },
                        {
                            title: dataSettingsTitle,
                            onClick: this.props.onTelemetrySettingsClicked,
                        },
                    ]}
                    onClickMyButton={this.handleClickMyButton}
                    onClickAiButton={this.handleClickAiButton}
                    onProjectTelemetryEvent={this.handleProjectTelemetryEvent}
                    onStorageInit={this.handleStorageInit}
                    onUpdateProjectTitle={this.handleUpdateProjectTitle}
                    platform="DESKTOP"
                    projectTitle={this.state.projectTitle}
                    {...childProps}
                />
            );
        }
    }

    ScratchDesktopGUIComponent.propTypes = {
        loadingState: PropTypes.oneOf(Object.values(LoadingStates)),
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
        loadingState: state.scratchGui.projectState.loadingState,
        vm: state.scratchGui.vm,
    });

    const mapDispatchToProps = (dispatch) => ({
        onLoadingStarted: () => dispatch(openLoadingProject()),
        onLoadingCompleted: () => dispatch(closeLoadingProject()),
        onHasInitialProject: (hasInitialProject, loadingState) => {
            if (hasInitialProject) {
                return dispatch(requestProjectUpload(loadingState));
            }
            return dispatch(setProjectId(defaultProjectId));
        },
        onFetchedInitialProjectData: (projectData, loadingState) =>
            dispatch(onFetchedProjectData(projectData, loadingState)),
        onLoadedProject: (loadingState, loadSuccess) =>
            dispatch(onLoadedProject(loadingState, false, loadSuccess)),
        onRequestNewProject: () => dispatch(requestNewProject(false)),
        onTelemetrySettingsClicked: () => dispatch(openTelemetryModal()),
        dispatch,
    });

    return connect(
        mapStateToProps,
        mapDispatchToProps
    )(ScratchDesktopGUIComponent);
};

export default ScratchDesktopGUIHOC;

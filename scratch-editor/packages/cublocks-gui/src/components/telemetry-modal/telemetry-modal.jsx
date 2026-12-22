import bindAll from "lodash.bindall";
import PropTypes from "prop-types";
import React from "react";
import {
    defineMessages,
    injectIntl,
    intlShape,
    FormattedMessage,
} from "react-intl";
import ReactModal from "react-modal";

import Box from "../box/box.jsx";

import styles from "./telemetry-modal.css";

const messages = defineMessages({
    label: {
        id: "gui.telemetryOptIn.label",
        defaultMessage: "Report statistics to improve Cublocks",
        description: "Cublocks telemetry modal label - for accessibility",
    },
    bodyText1: {
        defaultMessage:
            "The Cublocks Team is always looking to better understand how Cublocks is used around the " +
            "world. To help support this effort, Cublocks automatically sends usage information to " +
            "the Cublocks Team.",
        description: "First paragraph of body text for telemetry opt-in modal",
        id: "gui.telemetryOptIn.body1",
    },
    bodyText2: {
        defaultMessage:
            "The information we collect includes language selection, blocks usage, and some events like " +
            "saving, loading, and uploading a project, and the approximate location of the computer (country, region " +
            "and city, worked out from its internet address, which is not kept). We DO NOT collect names or any other " +
            "personal information. Please see our " +
            "{privacyPolicyLink} for more information.",
        description: "Second paragraph of body text for telemetry opt-in modal",
        id: "gui.telemetryOptIn.body2",
    },
    privacyPolicyLink: {
        defaultMessage: "Privacy Policy",
        description: "Link to the Cublocks privacy policy",
        id: "gui.telemetryOptIn.privacyPolicyLink",
    },
    enabledByDefault: {
        defaultMessage:
            "Usage data sharing is enabled by default to help improve Cublocks.",
        description: "Notice that telemetry is already enabled",
        id: "gui.telemetryOptIn.enabledByDefault",
    },
    canDisableLater: {
        defaultMessage:
            "You can disable this at any time in the Settings menu.",
        description: "Information about how to disable telemetry later",
        id: "gui.telemetryOptIn.canDisableLater",
    },
    okButton: {
        defaultMessage: "OK",
        description: "Button to close the informational telemetry modal",
        id: "gui.telemetryOptIn.buttonOK",
    },
});

class TelemetryModal extends React.PureComponent {
    constructor(props) {
        super(props);
        bindAll(this, ["handleClose"]);
    }

    handleClose() {
        this.props.onRequestClose();
    }

    render() {
        return (
            <ReactModal
                isOpen
                className={styles.modalContent}
                contentLabel={this.props.intl.formatMessage(messages.label)}
                overlayClassName={styles.modalOverlay}
                onRequestClose={this.handleClose}
            >
                <div dir={this.props.isRtl ? "rtl" : "ltr"}>
                    <Box className={styles.illustration} />

                    <Box className={styles.body}>
                        <p>
                            <FormattedMessage {...messages.bodyText1} />
                        </p>
                        <p>
                            <FormattedMessage
                                {...messages.bodyText2}
                                values={{
                                    privacyPolicyLink: (
                                        <a
                                            className={styles.privacyPolicyLink}
                                            href="https://cublocksprivacy.thecubeafrica.com/"
                                            onClick={
                                                this.props.onShowPrivacyPolicy
                                            }
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <FormattedMessage
                                                {...messages.privacyPolicyLink}
                                            />
                                        </a>
                                    ),
                                }}
                            />
                        </p>

                        {/* Informational notice – replaces the radio buttons */}
                        {/* <Box className={styles.infoNotice}>
                            <p className={styles.enabledNotice}>
                                <strong>
                                    <FormattedMessage
                                        {...messages.enabledByDefault}
                                    />
                                </strong>
                            </p>
                            <p className={styles.smallText}>
                                <FormattedMessage
                                    {...messages.canDisableLater}
                                />
                            </p>
                        </Box> */}

                        <Box className={styles.buttonRow}>
                            <button
                                className={styles.optIn}
                                onClick={this.handleClose}
                            >
                                <FormattedMessage {...messages.okButton} />
                            </button>
                        </Box>
                    </Box>
                </div>
            </ReactModal>
        );
    }
}

TelemetryModal.propTypes = {
    intl: intlShape.isRequired,
    isRtl: PropTypes.bool,
    onRequestClose: PropTypes.func.isRequired,
    onShowPrivacyPolicy: PropTypes.func,
};

export default injectIntl(TelemetryModal);

import React from "react";
import { compose } from "redux";
import GUI, { AppStateHOC } from "@cublocks/cublocks-gui";

import ScratchDesktopAppRoboticsStateHOC from "./ScratchDesktopAppRoboticsStateHOC.jsx";
import ScratchDesktopRoboticsGUIHOC from "./ScratchDesktopRoboticsGUIHOC.jsx";
import styles from "./style/app.css";

const appTarget = document.getElementById("app");
appTarget.className = styles.app || "app";

GUI.setAppElement(appTarget);

// note that redux's 'compose' function is just being used as a general utility to make
// the hierarchy of HOC constructor calls clearer here; it has nothing to do with redux's
// ability to compose reducers.
const WrappedRoboticsGui = compose(
    ScratchDesktopAppRoboticsStateHOC,
    AppStateHOC,
    ScratchDesktopRoboticsGUIHOC
)(GUI);

export default WrappedRoboticsGui;

import React from "react"; // <-- add this
import { ipcRenderer } from "electron";
import ReactDOM from "react-dom";
import log from "../common/log.js";

import AppElement from "./app.jsx";
import AppRoboticsElement from "./appRobotics.jsx";
//import AboutElement from "./about.jsx";
//  import PrivacyElement from "./privacy.jsx";
// import UsbElement from "./usb.jsx";
import RoboticsElement from "./robotics.jsx";
import SplashElement from "./splash.jsx";

// Mapping routes to components
const ROUTES = {
    app: AppElement,
    robotics: AppRoboticsElement,
    //about: AboutElement,
    //  privacy: PrivacyElement,
    // usb: UsbElement,
    splash: SplashElement,
    //robotics: RoboticsElement,
};

// Track current route
let currentRoute = null;

const renderRoute = (route) => {
    const RouteComponent = ROUTES[route];
    if (!RouteComponent) {
        log.error(`Unknown route: ${route}`);
        return;
    }

    currentRoute = route;
    const appTarget = document.getElementById("app");
    ReactDOM.render(<RouteComponent />, appTarget);
};

// Initial route
const initialRoute =
    new URLSearchParams(window.location.search).get("route") || "app";
renderRoute(initialRoute);

// Listen for route changes from main
ipcRenderer.on("navigate-to", (_e, route) => {
    if (route !== currentRoute) {
        renderRoute(route);
    }
});

// Focus hack for first render (optional)
ipcRenderer.on("ready-to-show", () => {
    document.activeElement.blur();
});

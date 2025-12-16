import React, { useState, useEffect } from "react";
import { ipcRenderer } from "electron";
import ReactDOM from "react-dom";
import log from "../common/log.js";

import AppElement from "./app.jsx";
import AppRoboticsElement from "./appRobotics.jsx";
// import RoboticsElement from "./robotics.jsx";
import SplashElement from "./splash.jsx";

// Mapping routes to components
const ROUTES = {
    app: AppElement,
    robotics: AppRoboticsElement,
    splash: SplashElement,
    // add other routes if needed
};

const AppRouter = () => {
    const [route, setRoute] = useState(
        new URLSearchParams(window.location.search).get("route") || "app"
    );

    useEffect(() => {
        const listener = (_e, newRoute) => {
            if (!ROUTES[newRoute]) {
                log.error(`Unknown route: ${newRoute}`);
                return;
            }
            setRoute(newRoute);
        };
        ipcRenderer.on("navigate-to", listener);

        ipcRenderer.on("ready-to-show", () => {
            document.activeElement.blur();
        });

        return () => {
            ipcRenderer.removeListener("navigate-to", listener);
        };
    }, []);

    const RouteComponent = ROUTES[route];
    return <RouteComponent />;
};

// Mount the router once
ReactDOM.render(<AppRouter />, document.getElementById("app"));

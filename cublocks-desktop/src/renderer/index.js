import React, { useState, useEffect, useRef } from "react";
import { ipcRenderer } from "electron";
import ReactDOM from "react-dom";
import log from "../common/log.js";

import AppElement from "./app.jsx";
import AppRoboticsElement from "./appRobotics.jsx";
import SplashElement from "./splash.jsx";

// =====================================================
// Route → Component mapping
// =====================================================
const ROUTES = {
    app: AppElement,
    robotics: AppRoboticsElement,
    splash: SplashElement,
};

// =====================================================
// App Router
// =====================================================
const AppRouter = () => {
    const [route, setRoute] = useState(
        new URLSearchParams(window.location.search).get("route") || "splash"
    );

    const launchHandledRef = useRef(false);


    // -------------------------------------------------
    // Handle initial file launch (.sb3 / .cube)
    // -------------------------------------------------
    useEffect(() => {
        const loadInitialLaunchContext = async () => {
            try {
                const ctx = await ipcRenderer.invoke(
                    "get-initial-launch-context"
                );

                if (!ctx || launchHandledRef.current) return;

                launchHandledRef.current = true;

                log.info(`Initial launch: ${ctx.filePath} → ${ctx.route}`);

                // Route first
                setRoute(ctx.route);

                // Forward project data to target app
                ipcRenderer.send("project-data-loaded", {
                    route: ctx.route,
                    filePath: ctx.filePath,
                    fileType: ctx.fileType,
                    data: ctx.data,
                });
            } catch (err) {
                log.error("Failed to load launch context", err);
            }
        };

        loadInitialLaunchContext();
    }, []);

    // -------------------------------------------------
    // Handle navigation requests from main process
    // -------------------------------------------------
    useEffect(() => {
        const onNavigate = (_e, newRoute) => {
            if (!ROUTES[newRoute]) {
                log.error(`Unknown route requested: ${newRoute}`);
                return;
            }
            setRoute(newRoute);
        };

        ipcRenderer.on("navigate-to", onNavigate);

        ipcRenderer.on("ready-to-show", () => {
            document.activeElement?.blur();
        });

        return () => {
            ipcRenderer.removeListener("navigate-to", onNavigate);
        };
    }, []);

    // -------------------------------------------------
    // Render
    // -------------------------------------------------
    const RouteComponent = ROUTES[route] || SplashElement;
    return <RouteComponent />;
};

// =====================================================
// Mount once
// =====================================================
ReactDOM.render(<AppRouter />, document.getElementById("app"));

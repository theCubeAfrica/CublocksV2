import React from "react";
import { ipcRenderer } from "electron";
import ReactDOM from "react-dom";
import log from "../common/log.js";
import { initRendererSentry } from "../common/sentryRenderer.js";
import { initRendererTelemetry, shutdownRendererTelemetry } from "./telemetry.js";
import { getLogger } from "../common/logger.js";

const routerLog = getLogger('renderer:router');

// Initialize Sentry for renderer process (React UI)
initRendererSentry();

// Initialize PostHog analytics for renderer process
initRendererTelemetry();

// Disable React DevTools in production for performance
if (typeof window !== 'undefined' && typeof window.__REACT_DEVTOOLS_GLOBAL_HOOK__ === 'object') {
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__.inject = function() {};
}

// Global error handler for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
    // Suppress Expo/Scratch LinkWeb promise rejections (benign)
    if (event.reason && typeof event.reason === 'object') {
        const reasonStr = event.reason.toString();
        if (reasonStr.includes('Share is not supported') || 
            reasonStr.includes('Asset') ||
            reasonStr.includes('Linking')) {
            event.preventDefault();
            routerLog.debug('Suppressed benign promise rejection:', event.reason);
            return;
        }
    }
    routerLog.error('Unhandled promise rejection:', event.reason);
});

import AppElement from "./app.jsx";
import RoboticsElement from "./robotics.jsx";
import SplashElement from "./splash.jsx";

const ROUTES = {
    app: AppElement,
    splash: SplashElement,
    robotics: RoboticsElement,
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

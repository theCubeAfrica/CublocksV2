/**
 * Navigation utility for managing routes across the application
 * Provides a centralized way to handle navigation with error recovery
 */

import { getLogger } from "../../common/logger";

const navLog = getLogger('renderer:navigation');
const { ipcRenderer } = window.require ? window.require("electron") : { ipcRenderer: null };

// Route definitions
export const ROUTES = {
    SPLASH: "splash",
    APP: "app",
    GAMES: "G",
    ROBOTICS: "P",
    ABOUT: "about",
    PRIVACY: "privacy",
    USB: "usb",
};

// Get current route from URL
export const getCurrentRoute = () => {
    if (typeof window === "undefined") return null;
    const params = new URLSearchParams(window.location.search);
    return params.get("route") || "splash";
};

// Navigate to a route
export const navigateTo = (route, options = {}) => {
    if (!ipcRenderer) {
        navLog.warn("IPC Renderer not available, navigation skipped");
        return Promise.resolve();
    }

    const { 
        skipHistory = false
    } = options;

    // Clear history if going to splash
    if (route === ROUTES.SPLASH && !skipHistory) {
        ipcRenderer.send("clear-navigation-history");
    }

    // Send navigation request (renderer will switch components, no page reload!)
    ipcRenderer.send("go-to", route);
    
    // Return resolved promise immediately since navigation is instant
    return Promise.resolve();
};

// Navigate back in history
export const navigateBack = () => {
    if (!ipcRenderer) {
        navLog.warn("IPC Renderer not available");
        return;
    }
    ipcRenderer.send("go-back");
};

// Navigate to splash screen (home)
export const navigateToSplash = () => {
    return navigateTo(ROUTES.SPLASH);
};

// Navigate to Games & Animations
export const navigateToGames = () => {
    return navigateTo(ROUTES.GAMES);
};

// Navigate to Robotics Playground
export const navigateToRobotics = () => {
    return navigateTo(ROUTES.ROBOTICS);
};

// Check if navigation is supported
export const isNavigationSupported = () => {
    return !!ipcRenderer;
};

// Create a safe navigation handler with error recovery
export const createNavigationHandler = (route, onError) => {
    return async () => {
        try {
            await navigateTo(route);
        } catch (error) {
            navLog.error(`Navigation failed: ${error.message}`);
            if (onError) {
                onError(error);
            }
            // Fallback: try to reload the page
            if (typeof window !== "undefined") {
                navLog.info("Attempting page reload as fallback");
                window.location.reload();
            }
        }
    };
};

export default {
    ROUTES,
    getCurrentRoute,
    navigateTo,
    navigateBack,
    navigateToSplash,
    navigateToGames,
    navigateToRobotics,
    isNavigationSupported,
    createNavigationHandler,
};

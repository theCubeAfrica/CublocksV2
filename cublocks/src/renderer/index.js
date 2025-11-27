// High-performance router optimized for low-spec school computers
// Keeps components MOUNTED but HIDDEN to preserve their internal state
// Uses visibility + pointer-events to prevent rendering overhead while maintaining state

import { ipcRenderer } from "electron";
import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import log from "../common/log.js";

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
            console.debug('Suppressed benign promise rejection:', event.reason);
            return;
        }
    }
    console.error('Unhandled promise rejection:', event.reason);
});

ipcRenderer.on("ready-to-show", () => {
    document.activeElement.blur();
});

// Get initial route from URL
const initialRoute = new URLSearchParams(window.location.search).get("route") || "splash";

// Component cache to keep components mounted
const componentCache = {};

// Simple Router Component - Keeps components mounted for state preservation
function AppRouter() {
    const [currentRoute, setCurrentRoute] = useState(initialRoute);
    const [loadedComponents, setLoadedComponents] = useState({});
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [mountedRoutes, setMountedRoutes] = useState(new Set([initialRoute]));

    
    // Use ref to track if component is mounted (avoid state updates after unmount)
    const isMountedRef = useRef(true);
    
    useEffect(() => {
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    // Function to load a component for a given route
    const loadComponent = (route) => {
        if (componentCache[route]) {
            log.info(`Component already cached for route: ${route}`);
            if (isMountedRef.current) {
                setLoadedComponents(prev => ({
                    ...prev,
                    [route]: componentCache[route]
                }));
            }
            return Promise.resolve();
        }
        
        log.info(`Loading component for route: ${route}`);
        let componentPromise;
        switch (route) {
            case "app":
                componentPromise = import("./app.jsx");
                break;
            case "robotics":
                componentPromise = import("./robotics.jsx");
                break;
            case "splash":
                componentPromise = import("./splash.jsx");
                break;
            case "about":
                componentPromise = import("./about.jsx");
                break;
            case "privacy":
                componentPromise = import("./privacy.jsx");
                break;
            case "usb":
                componentPromise = import("./usb.jsx");
                break;
            case "linkApp":
                componentPromise = import("./linkApp.jsx");
                break;
            default:
                componentPromise = import("./splash.jsx");
        }

        return componentPromise
            .then((module) => {
                componentCache[route] = module.default;
                if (isMountedRef.current) {
                    setLoadedComponents(prev => ({
                        ...prev,
                        [route]: module.default
                    }));
                }
                log.info(`Loaded component for route: ${route}`);
            })
            .catch((error) => {
                log.error(`Error loading route ${route}:`, error);
            });
    };

    // Load initial component on mount
    useEffect(() => {
        loadComponent(initialRoute).then(() => {
            setIsInitialLoading(false);
        });
    }, []);

    // Load component when route changes (only if not already loaded)
    useEffect(() => {
        if (!isInitialLoading && !loadedComponents[currentRoute]) {
            loadComponent(currentRoute);
        }
    }, [currentRoute, isInitialLoading, loadedComponents]);

    // Listen for route changes from main process
    useEffect(() => {
        const handleRouteChange = (event, mode) => {
            log.info(`Route change requested: ${mode}`);
            
            const routeMap = {
                G: "app",
                P: "robotics",
                splash: "splash",
                app: "app",
                robotics: "robotics",
            };
            
            const newRoute = routeMap[mode] || mode;
            
            // Keep components mounted but hide inactive ones to preserve state (Scratch stage/WebGL)
            setMountedRoutes(prev => new Set([...prev, newRoute]));
            setCurrentRoute(newRoute);
            
            log.info(`Switched to route: ${newRoute} (keeping components mounted but hidden)`);
            
            // Notify main process that navigation completed
            ipcRenderer.send("route-changed", newRoute);
        };

        ipcRenderer.on("navigate-to", handleRouteChange);
        
        return () => {
            ipcRenderer.removeListener("navigate-to", handleRouteChange);
        };
    }, []);

    // Render all loaded components, hide inactive ones
    if (isInitialLoading) {
        return React.createElement('div', {
            style: {
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                background: '#667eea',
                color: 'white',
                fontSize: '24px',
                fontFamily: 'Arial, sans-serif',
            }
        }, 'Loading...');
    }

    return React.createElement('div', { 
        style: { 
            width: '100%', 
            height: '100vh',
            position: 'relative',
            overflow: 'hidden',
        } 
    },
        Object.entries(loadedComponents).filter(([route]) => mountedRoutes.has(route)).map(([route, Component]) => {
            const isActive = route === currentRoute;
            return React.createElement('div', {
                key: route,
                style: {
                    position: isActive ? 'relative' : 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    visibility: isActive ? 'visible' : 'hidden',
                    pointerEvents: isActive ? 'auto' : 'none',
                    zIndex: isActive ? 1 : 0,
                }
            }, Component);
        })
    );
}

// Render the router
const appTarget = document.getElementById("app");
ReactDOM.render(React.createElement(AppRouter), appTarget);

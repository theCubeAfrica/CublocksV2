const LOCALE_STORAGE_KEY = "cublocks-locale"; // Must match what Scratch uses

const isElectron = typeof window !== "undefined" && window.require && !!window.require("electron");

export const setStoredLocale = (locale) => {
    if (isElectron) {
        try {
            const { ipcRenderer } = window.require("electron");
            ipcRenderer.send("set-locale", locale);
        } catch (e) {
            console.warn("Failed to send locale to main process", e);
        }
    } else {
        // Web: use localStorage
        try {
            localStorage.setItem(LOCALE_STORAGE_KEY, locale);
        } catch (e) {
            console.warn("Failed to save locale to localStorage", e);
        }
    }
};

// Optional: you can also export getStoredLocale if you want sync fallback
export const getStoredLocale = () => {
    if (isElectron) {
        // Sync fallback — returns "en" immediately, correct one applied async elsewhere
        return "en";
    }
    try {
        return localStorage.getItem(LOCALE_STORAGE_KEY) || "en";
    } catch (e) {
        return "en";
    }
};
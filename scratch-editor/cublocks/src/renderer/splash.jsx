import React, { useCallback } from "react";

import styles from "./splash.css";

// Safe Electron access (works if NodeIntegration is enabled)
const { ipcRenderer } =
    typeof window !== "undefined" && window.require
        ? window.require("electron")
        : { ipcRenderer: null };

const SplashElement = () => {
    const handleSelect = useCallback((mode) => {
        // mode: "G" for Games & Animations, "P" for Robotics Playground
        if (ipcRenderer) {
            ipcRenderer.send("go-to", mode);
        } else {
            // Browser/dev fallback
            console.log("go-to", mode);
        }
    }, []);

    return (
        <div className={styles.splashWrap}>
            <h2 className={styles.tagline}>Choose Your Adventure!</h2>

            <div className={styles.buttons}>
                <button
                    className={`${styles.modeButton} ${styles.gamesBtn}`}
                    onClick={() => handleSelect("G")}
                >
                    <span
                        className={styles.emoji}
                        role="img"
                        aria-label="gamepad"
                    >
                        🎮
                    </span>
                    <span className={styles.btnText}>Games & Animations</span>
                </button>

                <button
                    className={`${styles.modeButton} ${styles.roboticsBtn}`}
                    onClick={() => handleSelect("P")}
                >
                    <span
                        className={styles.emoji}
                        role="img"
                        aria-label="robot"
                    >
                        🤖
                    </span>
                    <span className={styles.btnText}>Robotics Playground</span>
                </button>
            </div>
        </div>
    );
};

export default <SplashElement />;

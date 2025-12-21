import React, { useCallback, useEffect, useState } from "react";
import styles from "./splash.css";
import happyRobot from "../icon/happyRobot.png";
import { useTranslation } from "react-i18next";
import i18n from "./i18n";

import { LOCALE_STORAGE_KEY } from "../../../constants/locale";

const SplashElement = () => {
    const { t } = useTranslation();

    // Load and apply the persisted locale on mount
    useEffect(() => {
        const loadLocale = async () => {
            let locale = "en"; // Default fallback

            // Electron environment?
            if (typeof window !== "undefined" && window.require) {
                try {
                    const { ipcRenderer } = window.require("electron");
                    locale = await ipcRenderer.invoke("get-locale");
                } catch (err) {
                    console.warn("Failed to fetch locale from main process, falling back to localStorage", err);
                    // Fallback to localStorage in case of error
                    locale = localStorage.getItem(LOCALE_STORAGE_KEY) || "en";
                }
            } else {
                // Web browser environment
                locale = localStorage.getItem(LOCALE_STORAGE_KEY) || "en";
            }

            // Apply the locale to i18next
            i18n.changeLanguage(locale);
        };

        loadLocale();
    }, []);

    const messages = [
        t("msg_fun"),
        t("msg_create"),
        t("msg_ready"),
        t("msg_adventure"),
        t("msg_imagination"),
        t("msg_playground"),
    ];

    const [speechText, setSpeechText] = useState(messages[0]);

    const handleSelect = useCallback((mode) => {
        // Fade out
        document.body.classList.add(styles["fade-out"]);

        // Confetti
        const colors =
            mode === "app"
                ? [
                      "#ff9a9e",
                      "#fad0c4",
                      "#a1c4fd",
                      "#c2e9fb",
                      "#ffecd2",
                      "#fcb69f",
                      "#ff9ff3",
                      "#feca57",
                      "#ff6b6b",
                      "#48dbfb",
                  ]
                : Array(10)
                      .fill()
                      .map(() => `hsl(${Math.random() * 60 + 180}, 70%, 60%)`);

        for (let i = 0; i < 100; i++) {
            setTimeout(() => {
                const confetti = document.createElement("div");
                confetti.className = styles.confetti;
                confetti.style.left = `${Math.random() * 100}%`;
                confetti.style.backgroundColor =
                    colors[Math.floor(Math.random() * colors.length)];
                confetti.style.animationDuration = `${Math.random() * 3 + 2}s`;
                confetti.style.width = `${Math.random() * 15 + 10}px`;
                confetti.style.height = confetti.style.width;
                confetti.style.borderRadius = Math.random() > 0.5 ? "50%" : "0";
                document.body.appendChild(confetti);
                setTimeout(() => confetti.remove(), 5000);
            }, i * 30);
        }

        // Navigate
        setTimeout(() => {
            if (typeof window !== "undefined" && window.require) {
                const { ipcRenderer } = window.require("electron");
                ipcRenderer.send("go-to", mode);
            } else {
                console.log("Navigating to:", mode); // Dev/web fallback
            }
        }, 500);
    }, []);

    // Background stars
    useEffect(() => {
        const starsContainer = document.createElement("div");
        starsContainer.className = styles.stars;
        document.body.appendChild(starsContainer);

        for (let i = 0; i < 100; i++) {
            const star = document.createElement("div");
            star.className = styles.star;
            const size = Math.random() * 3 + 1;
            star.style.width = `${size}px`;
            star.style.height = `${size}px`;
            star.style.left = `${Math.random() * 100}%`;
            star.style.top = `${Math.random() * 100}%`;
            star.style.animationDelay = `${Math.random() * 2}s`;
            star.style.animationDuration = `${Math.random() * 2 + 1}s`;
            starsContainer.appendChild(star);
        }

        return () => starsContainer.remove();
    }, []);

    // Floating emojis
    useEffect(() => {
        const emojis = [
            "🌟", "🎮", "🤖", "🎨", "👾", "🚀", "🎲",
            "🖥️", "💾", "⚙️", "🔌", "💻", "🔬", "🧮",
            "🤯", "📟", "🔧", "🧬", "🖨️", "⚡️",
        ];
        const floatingContainer = document.createElement("div");
        floatingContainer.className = styles.floatingShapes;
        document.body.appendChild(floatingContainer);

        for (let i = 0; i < 10; i++) {
            const emoji = document.createElement("div");
            emoji.className = styles.shape;
            emoji.style.fontSize = `${Math.random() * 30 + 20}px`;
            emoji.style.left = `${Math.random() * 100}%`;
            emoji.style.top = `${Math.random() * 100}%`;
            emoji.style.animationDuration = `${Math.random() * 15 + 10}s`;
            emoji.style.animationDelay = `${Math.random() * 5}s`;
            emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            floatingContainer.appendChild(emoji);
        }

        return () => floatingContainer.remove();
    }, []);

    // Rotate speech bubble messages
    useEffect(() => {
        const interval = setInterval(() => {
            const randomMessage = messages[Math.floor(Math.random() * messages.length)];
            setSpeechText(randomMessage);
        }, 5000);
        return () => clearInterval(interval);
    }, [messages]);

    return (
        <div className={styles.splashWrap}>
            <div className={styles.stars}></div>
            <div className={styles.floatingShapes}></div>
            <h2 className={styles.tagline}>{t("splash_title")}</h2>
            <div className={styles.speechBubble}>{speechText}</div>
            <img
                src={happyRobot}
                alt="Happy robot"
                className={styles.character}
            />
            <div className={styles.buttons}>
                <button
                    className={`${styles.modeButton} ${styles.gamesBtn}`}
                    onClick={() => handleSelect("app")}
                >
                    <span className={styles.emoji} role="img" aria-label="gamepad">
                        🎮
                    </span>
                    <span className={styles.btnText}>{t("games")}</span>
                </button>
                <button
                    className={`${styles.modeButton} ${styles.roboticsBtn}`}
                    onClick={() => handleSelect("robotics")}
                >
                    <span className={styles.emoji} role="img" aria-label="robot">
                        🤖
                    </span>
                    <span className={styles.btnText}>{t("robotics")}</span>
                </button>
            </div>
        </div>
    );
};

export default SplashElement;
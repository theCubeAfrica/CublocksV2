import React, { useCallback, useEffect, useState } from "react";
import styles from "./splash.css";
import happyRobot from "../icon/happyRobot.png"; // Adjust path based on file location
import { useTranslation } from "react-i18next";
import i18n from "./i18n";

import { LOCALE_STORAGE_KEY } from "../../../constants/locale";

// Safe Electron access
const { ipcRenderer } =
    typeof window !== "undefined" && window.require
        ? window.require("electron")
        : { ipcRenderer: null };

const SplashElement = () => {
    const { t } = useTranslation();

    // Initialize i18next language from Scratch locale

useEffect(() => {
    if (window.require) {
        const { ipcRenderer } = window.require("electron");
        ipcRenderer.invoke("get-locale").then(locale => {
            i18n.changeLanguage(locale || "en");
        });
    }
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
        // Add fade-out effect
        document.body.classList.add(styles["fade-out"]);

        // Create confetti explosion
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
                setTimeout(() => confetti.remove(), 500);
            }, i * 30);
        }

        // Navigate after animation
        setTimeout(() => {
            if (ipcRenderer) {
                ipcRenderer.send("go-to", mode);
            } else {
                console.log("go-to", mode);
            }
        }, 500);
    }, []);

    // Initialize stars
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

    // Initialize floating emojis
    useEffect(() => {
        //const emojis = ["🌟", "🎮", "🤖", "🎨", "👾", "🚀", "🎲"];
        const emojis = [
            "🌟",
            "🎮",
            "🤖",
            "🎨",
            "👾",
            "🚀",

            "🎲",
            "🖥️",
            "💾",
            "⚙️",
            "🔌",
            "💻",
            "🔬",
            "🧮",
            "🤯",
            "📟",
            "🔧",
            "🧬",
            "🖨️",
            "⚡️",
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
            emoji.textContent =
                emojis[Math.floor(Math.random() * emojis.length)];
            floatingContainer.appendChild(emoji);
            console.log("Emoji added:", emoji.textContent); // Debug log
        }

        return () => floatingContainer.remove();
    }, []);

    // Speech bubble text rotation
    useEffect(() => {
        const interval = setInterval(() => {
            const randomMessage =
                messages[Math.floor(Math.random() * messages.length)];
            setSpeechText(randomMessage);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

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
                    <span
                        className={styles.emoji}
                        role="img"
                        aria-label="gamepad"
                    >
                        🎮
                    </span>
                    <span className={styles.btnText}>{t("games")}</span>
                </button>
                <button
                    className={`${styles.modeButton} ${styles.roboticsBtn}`}
                    onClick={() => handleSelect("robotics")}
                >
                    <span
                        className={styles.emoji}
                        role="img"
                        aria-label="robot"
                    >
                        🤖
                    </span>
                    <span className={styles.btnText}>{t("robotics")}</span>
                </button>
            </div>
        </div>
    );
};

export default SplashElement;

import React, { useCallback, useEffect, useMemo, useState } from "react";
import styles from "./splash.css";
import happyRobot from "../icon/happyRobot.png";
import { useTranslation } from "react-i18next";
import i18n from "./i18n";
import { LOCALE_STORAGE_KEY } from "../../../constants/locale";

const SplashElement = () => {
    const { t } = useTranslation();

    const [localeReady, setLocaleReady] = useState(false);
    const [speechText, setSpeechText] = useState("");

    // Load and apply locale BEFORE rendering UI
    useEffect(() => {
        const loadLocale = async () => {
            let locale = "en";

            if (typeof window !== "undefined" && window.require) {
                try {
                    const { ipcRenderer } = window.require("electron");
                    locale = await ipcRenderer.invoke("get-locale");
                } catch {
                    locale = localStorage.getItem(LOCALE_STORAGE_KEY) || "en";
                }
            } else {
                locale = localStorage.getItem(LOCALE_STORAGE_KEY) || "en";
            }

            if (i18n.language !== locale) {
                await i18n.changeLanguage(locale);
            }

            setLocaleReady(true);
        };

        loadLocale();
    }, []);

    // Messages recomputed ONLY when language changes
    const messages = useMemo(
        () => [
            t("msg_fun"),
            t("msg_create"),
            t("msg_ready"),
            t("msg_adventure"),
            t("msg_imagination"),
            t("msg_playground"),
        ],
        [i18n.language]
    );

    // Initialize speech text after locale is ready
    useEffect(() => {
        if (localeReady && messages.length) {
            setSpeechText(messages[0]);
        }
    }, [localeReady, messages]);

    // Rotate speech bubble messages
    useEffect(() => {
        if (!localeReady) return;

        const interval = setInterval(() => {
            setSpeechText(
                messages[Math.floor(Math.random() * messages.length)]
            );
        }, 5000);

        return () => clearInterval(interval);
    }, [localeReady, messages]);

    // Background stars
    useEffect(() => {
        if (!localeReady) return;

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
    }, [localeReady]);

    // Floating emojis
    useEffect(() => {
        if (!localeReady) return;

        const emojis = [
            "🌟","🎮","🤖","🎨","👾","🚀","🎲",
            "🖥️","💾","⚙️","🔌","💻","🔬","🧮",
            "🤯","📟","🔧","🧬","🖨️","⚡️",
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
    }, [localeReady]);

    // Mode selection (UNCHANGED)
    const handleSelect = useCallback((mode) => {
        document.body.classList.add(styles["fade-out"]);

        const colors =
            mode === "app"
                ? ["#ff9a9e","#fad0c4","#a1c4fd","#c2e9fb","#ffecd2"]
                : Array.from({ length: 10 }, () =>
                      `hsl(${Math.random() * 60 + 180}, 70%, 60%)`
                  );

        for (let i = 0; i < 100; i++) {
            setTimeout(() => {
                const confetti = document.createElement("div");
                confetti.className = styles.confetti;
                confetti.style.left = `${Math.random() * 100}%`;
                confetti.style.backgroundColor =
                    colors[Math.floor(Math.random() * colors.length)];
                confetti.style.animationDuration = `${Math.random() * 3 + 2}s`;
                document.body.appendChild(confetti);
                setTimeout(() => confetti.remove(), 5000);
            }, i * 30);
        }

        setTimeout(() => {
            if (window?.require) {
                const { ipcRenderer } = window.require("electron");
                ipcRenderer.send("go-to", mode);
            }
        }, 500);
    }, []);

    // BLOCK render until locale is ready (prevents flicker)
    if (!localeReady) return null;

    return (
        <div className={styles.splashWrap}>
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

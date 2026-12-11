import React, { useCallback, useEffect, useMemo, useState } from "react";
import styles from "./splash.css";
import happyRobot from "../icon/happyRobot.png";
import cublocksLogo from "../icon/cublocks.svg";
import { useTranslation } from "react-i18next";
import i18n from "./i18n";
import { LOCALE_STORAGE_KEY } from "../../../constants/locale";

// Decorative block shapes floating in the background: [left %, top %, size px, colour, delay s]
const BLOCKS = [
    [6, 14, 46, "#4C97FF", 0],
    [88, 10, 38, "#FFBF00", 1.5],
    [12, 72, 34, "#59C059", 3],
    [82, 68, 50, "#9966FF", 0.8],
    [30, 88, 26, "#FF8C1A", 2.2],
    [94, 42, 28, "#E53A4C", 4],
    [3, 44, 24, "#5CB1D6", 2.8],
];

// Mode icons (drawn in the card colours; emojis look different on every system)
const GamepadIcon = () => (
    <svg width="48" height="48" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
            d="M18 18h28c8.8 0 14.5 6.6 15.6 15.4l1.7 13.2c.8 6.4-6.6 10.2-11.3 5.8L44.6 45H19.4l-7.4 7.4C7.3 56.8-.1 53 .7 46.6l1.7-13.2C3.5 24.6 9.2 18 18 18z"
            fill="#E53A4C"
        />
        <path d="M17 27v12M11 33h12" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="44" cy="27.5" r="3.3" fill="#FFBF00" />
        <circle cx="51.5" cy="35" r="3.3" fill="#fff" />
        <circle cx="36.5" cy="35" r="3.3" fill="#fff" />
        <circle cx="44" cy="42.5" r="3.3" fill="#FFBF00" />
    </svg>
);

const RobotIcon = () => (
    <svg width="48" height="48" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M32 6v8" stroke="#1A7FD1" strokeWidth="4" strokeLinecap="round" />
        <circle cx="32" cy="6" r="4" fill="#FFBF00" />
        <rect x="4" y="28" width="7" height="16" rx="3.5" fill="#1A7FD1" />
        <rect x="53" y="28" width="7" height="16" rx="3.5" fill="#1A7FD1" />
        <rect x="10" y="14" width="44" height="40" rx="12" fill="#1A7FD1" />
        <rect x="16" y="22" width="32" height="18" rx="9" fill="#fff" />
        <circle cx="25" cy="31" r="4.5" fill="#1A7FD1" />
        <circle cx="39" cy="31" r="4.5" fill="#1A7FD1" />
        <path d="M24 47h16" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </svg>
);

const SplashElement = () => {
    const { t } = useTranslation();

    const [localeReady, setLocaleReady] = useState(false);
    const [speechText, setSpeechText] = useState("");
    const [leaving, setLeaving] = useState(false);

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

    // Mode selection: confetti, fade out, then open the chosen mode
    const handleSelect = useCallback((mode) => {
        if (leaving) return;
        setLeaving(true);

        const colors =
            mode === "app"
                ? ["#E53A4C", "#FF8C1A", "#FFBF00", "#FF6680", "#FFFFFF"]
                : ["#1A7FD1", "#25B4E8", "#59C059", "#9966FF", "#FFFFFF"];

        for (let i = 0; i < 80; i++) {
            setTimeout(() => {
                const confetti = document.createElement("div");
                confetti.className = styles.confetti;
                confetti.style.left = `${Math.random() * 100}%`;
                confetti.style.backgroundColor =
                    colors[Math.floor(Math.random() * colors.length)];
                confetti.style.animationDuration = `${Math.random() * 2 + 1.5}s`;
                document.body.appendChild(confetti);
                setTimeout(() => confetti.remove(), 4000);
            }, i * 8);
        }

        setTimeout(() => {
            if (window?.require) {
                const { ipcRenderer } = window.require("electron");
                ipcRenderer.send("go-to", mode);
            }
        }, 650);
    }, [leaving]);

    // BLOCK render until locale is ready (prevents flicker)
    if (!localeReady) return null;

    return (
        <div className={`${styles.splashWrap} ${leaving ? styles.leaving : ""}`}>
            <div className={styles.blocks} aria-hidden="true">
                {BLOCKS.map(([left, top, size, color, delay], i) => (
                    <span
                        key={i}
                        className={styles.block}
                        style={{
                            left: `${left}%`,
                            top: `${top}%`,
                            width: size,
                            height: size,
                            backgroundColor: color,
                            animationDelay: `${delay}s`,
                        }}
                    />
                ))}
            </div>

            <header className={styles.header}>
                <img src={cublocksLogo} alt="Cublocks" className={styles.logo} />
            </header>

            <main className={styles.main}>
                <h1 className={styles.title}>{t("splash_title")}</h1>
                <p className={styles.subtitle}>{t("splash_subtitle")}</p>

                <div className={styles.cards}>
                    <button
                        type="button"
                        className={`${styles.card} ${styles.gamesCard}`}
                        onClick={() => handleSelect("app")}
                    >
                        <span className={styles.iconCircle}>
                            <GamepadIcon />
                        </span>
                        <span className={styles.cardTitle}>{t("games")}</span>
                        <span className={styles.cardDesc}>{t("games_desc")}</span>
                        <span className={styles.startPill}>
                            {t("start")} <span aria-hidden="true">→</span>
                        </span>
                    </button>

                    <button
                        type="button"
                        className={`${styles.card} ${styles.roboticsCard}`}
                        onClick={() => handleSelect("robotics")}
                    >
                        <span className={styles.iconCircle}>
                            <RobotIcon />
                        </span>
                        <span className={styles.cardTitle}>{t("robotics")}</span>
                        <span className={styles.cardDesc}>{t("robotics_desc")}</span>
                        <span className={styles.startPill}>
                            {t("start")} <span aria-hidden="true">→</span>
                        </span>
                    </button>
                </div>
            </main>

            <footer className={styles.mascot}>
                <img src={happyRobot} alt="" className={styles.robot} />
                <div className={styles.speechBubble} key={speechText}>
                    {speechText}
                </div>
            </footer>
        </div>
    );
};

export default SplashElement;

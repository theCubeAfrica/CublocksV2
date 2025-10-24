import React, { useCallback, useEffect, useState } from "react";
import styles from "./splash.css";
import happyRobot from "../icon/happyRobot.png"; // Adjust path based on file location

// Safe Electron access
const { ipcRenderer } =
    typeof window !== "undefined" && window.require
        ? window.require("electron")
        : { ipcRenderer: null };

const SplashElement = () => {
    const [speechText, setSpeechText] = useState(
        "Pick where you want to play today!"
    );

    const messages = [
        "Let's have some fun!",
        "What will you create today?",
        "Adventure awaits!",
        "Your imagination is the limit!",
        "Ready to play?",
        "Pick your playground!",
    ];

    const handleSelect = useCallback((mode) => {
        // Add fade-out effect
        document.body.classList.add(styles["fade-out"]);

        // Create confetti explosion
        const colors =
            mode === "G"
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

        // Play click sound
        const clickSound = new Audio(
            "https://assets.mixkit.co/sfx/preview/mixkit-arcade-game-jump-coin-216.mp3"
        );
        clickSound.volume = 0.5;
        clickSound.play();

        // Navigate after animation
        setTimeout(() => {
            if (ipcRenderer) {
                ipcRenderer.send("go-to", mode);
            } else {
                console.log("go-to", mode);
            }
        }, 1000);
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
        const emojis = ["🌟", "🎮", "🤖", "🎨", "👾", "🚀", "🌈", "🎲"];
        const floatingContainer = document.createElement("div");
        floatingContainer.className = styles.floatingShapes;
        document.body.appendChild(floatingContainer);

        for (let i = 0; i < 10; i++) {
            setTimeout(() => {
                const emoji = document.createElement("div");
                emoji.style.position = "absolute";
                emoji.style.fontSize = `${Math.random() * 30 + 20}px`;
                emoji.style.left = `${Math.random() * 100}%`;
                emoji.style.top = `${Math.random() * 100}%`;
                emoji.style.opacity = "0.8";
                emoji.style.animation = `${styles.float} ${
                    Math.random() * 15 + 10
                }s linear infinite`;
                emoji.style.animationDelay = `${Math.random() * 5}s`;
                emoji.textContent =
                    emojis[Math.floor(Math.random() * emojis.length)];
                floatingContainer.appendChild(emoji);
            }, i * 500);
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

    // Play background music
    useEffect(() => {
        const backgroundMusic = new Audio(
            "https://assets.mixkit.co/music/preview/mixkit-happy-children-938.mp3"
        );
        backgroundMusic.volume = 0.3;
        backgroundMusic.loop = true;
        backgroundMusic
            .play()
            .catch((e) => console.log("Auto-play prevented:", e));
        return () => backgroundMusic.pause();
    }, []);

    return (
        <div className={styles.splashWrap}>
            <div className={styles.stars}></div>
            <div className={styles.floatingShapes}>
                <div className={styles.shape}></div>
                <div className={styles.shape}></div>
                <div className={styles.shape}></div>
                <div className={styles.shape}></div>
            </div>
            <h2 className={styles.tagline}>Choose Your Adventure!</h2>
            <div className={styles.speechBubble}>{speechText}</div>
            <img
                src={happyRobot}
                alt="Happy robot"
                className={styles.character}
            />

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

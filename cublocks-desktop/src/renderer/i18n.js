// src/splash/i18n.js (or wherever your splash i18n file is)

import i18n from "i18next";
import { initReactI18next } from "react-i18next"; // ← Add this import if not present

i18n
    .use(initReactI18next) // Important: binds i18next to React
    .init({
        // Remove lng: "en" — we set it dynamically in preload
        fallbackLng: "en",
        debug: process.env.NODE_ENV === "development",

        // ← THIS IS THE MISSING PART: Add your translations here
        resources: {
            en: {
                translation: {
                    splash_title: "Choose Your Adventure!",
                    games: "Games & Animations",
                    robotics: "Robotics Playground",
                    splash_subtitle: "Pick a mode to start creating.",
                    games_desc: "Make games, stories and animations with sprites and sounds.",
                    robotics_desc: "Code the ESP32 board with sensors, motors and lights.",
                    start: "Start",
                    msg_fun: "Let's have some fun!",
                    msg_create: "What will you create today?",
                    msg_ready: "Ready to play?",
                    msg_adventure: "Adventure awaits!",
                    msg_imagination: "Your imagination is the limit!",
                    msg_playground: "Pick your playground!",
                },
            },
            sw: { // Example for Swahili — add your actual translations
                translation: {
                    splash_title: "Chagua Safari Yako!",
                    games: "Michezo na Michoro",
                    robotics: "Uwanja wa Roboti",
                    splash_subtitle: "Chagua hali ili uanze kubuni.",
                    games_desc: "Tengeneza michezo, hadithi na michoro hai kwa wahusika na sauti.",
                    robotics_desc: "Panga programu ya bodi ya ESP32 yenye vihisi, mota na taa.",
                    start: "Anza",
                    msg_fun: "Tufurahie!",
                    msg_create: "Utatengeneza nini leo?",
                    msg_ready: "Uko tayari kucheza?",
                    msg_adventure: "Safari inakusubiri!",
                    msg_imagination: "Ubunifu wako ndio kikomo!",
                    msg_playground: "Chagua uwanja wako!",
                },
            },
            // Add more languages here as needed
        },

        interpolation: {
            escapeValue: false, // React handles escaping
        },
    });

export default i18n;
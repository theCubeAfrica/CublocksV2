// src/splash/i18n.js  (or wherever you keep splash-specific translations)

import i18n from "i18next";

i18n.init({
    // Start with English as the default language
    // The actual saved locale will be applied shortly after mount via i18n.changeLanguage()
    lng: "en",
    fallbackLng: "en",

    // Your splash screen translations
    resources: {
        en: {
            translation: {
                splash_title: "Choose Your Adventure!",
                games: "Games & Animations",
                robotics: "Robotics Playground",
                msg_fun: "Let's have some fun!",
                msg_create: "What will you create today?",
                msg_ready: "Ready to play?",
                msg_adventure: "Adventure awaits!",
                msg_imagination: "Your imagination is the limit!",
                msg_playground: "Pick your playground!",
            },
        },
        sw: {
            translation: {
                splash_title: "Chagua Safari Yako!",
                games: "Michezo na Michoro",
                robotics: "Uwanja wa Roboti",
                msg_fun: "Tufurahie!",
                msg_create: "Utatengeneza nini leo?",
                msg_ready: "Uko tayari kucheza?",
                msg_adventure: "Safari inakusubiri!",
                msg_imagination: "Ubunifu wako ndio kikomo!",
                msg_playground: "Chagua uwanja wako!",
            },
        },
        // Add more languages here in the future (e.g., es, fr, ar, etc.)
    },

    interpolation: {
        escapeValue: false, // React already escapes by default
    },

    // Optional: reduce logging in production
    debug: process.env.NODE_ENV === "development",
});

export default i18n;
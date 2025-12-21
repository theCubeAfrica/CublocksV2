import i18n from "i18next";
import { LOCALE_STORAGE_KEY } from "../../../constants/locale";

const savedLocale = localStorage.getItem(LOCALE_STORAGE_KEY) || "en";

i18n.init({
    lng: savedLocale,
    fallbackLng: "en",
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
    },
    interpolation: { escapeValue: false },
});

export default i18n;

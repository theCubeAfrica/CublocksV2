import { addLocaleData } from "react-intl";
import { localeData, isRtl } from "scratch-l10n";
import editorMessages from "scratch-l10n/locales/editor-msgs";

// Import the persistence functions
import { setStoredLocale } from "../lib/locale-storage";  // Adjust path if needed

addLocaleData(localeData);

const UPDATE_LOCALES = "scratch-gui/locales/UPDATE_LOCALES";
const SELECT_LOCALE = "scratch-gui/locales/SELECT_LOCALE";

// Initial state: default to "en" — correct locale will be applied later if needed
const initialState = {
    isRtl: isRtl("en"),
    locale: "en",
    messagesByLocale: editorMessages,
    messages: editorMessages.en
};

const reducer = function (state = initialState, action) {
    switch (action.type) {
        case SELECT_LOCALE: {
            // This is the line causing the error if setStoredLocale is missing
            setStoredLocale(action.locale);  // ← Persist in Electron (via IPC) or web (localStorage)

            return {
                ...state,
                isRtl: isRtl(action.locale),
                locale: action.locale,
                messages: state.messagesByLocale[action.locale] || editorMessages.en
            };
        }

        case UPDATE_LOCALES:
            return {
                ...state,
                messagesByLocale: action.messagesByLocale,
                messages:
                    action.messagesByLocale[state.locale] ||
                    action.messagesByLocale.en
            };

        default:
            return state;
    }
};

const selectLocale = locale => ({
    type: SELECT_LOCALE,
    locale
});

const setLocales = localesMessages => ({
    type: UPDATE_LOCALES,
    messagesByLocale: localesMessages
});

const initLocale = function (currentState, locale) {
    if (currentState.messagesByLocale[locale]) {
        return {
            ...currentState,
            isRtl: isRtl(locale),
            locale,
            messages: currentState.messagesByLocale[locale]
        };
    }
    return currentState;
};

export {
    reducer as default,
    initialState as localesInitialState,
    initLocale,
    selectLocale,
    setLocales
};
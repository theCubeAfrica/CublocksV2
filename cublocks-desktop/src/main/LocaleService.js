import { ipcMain } from "electron";
import Store from "electron-store";

const store = new Store({ name: "cublocks-preferences" });
const DEFAULT_LOCALE = "en";

class LocaleService {
    constructor() {
        this._locale = store.get("locale", DEFAULT_LOCALE);
    }

    get locale() {
        return this._locale;
    }

    set locale(value) {
        this._locale = value;
        store.set("locale", value);
    }
}

const localeService = new LocaleService();

// IPC API
ipcMain.handle("get-locale", () => localeService.locale);
ipcMain.on("set-locale", (_e, locale) => {
    localeService.locale = locale;
});

export default localeService;

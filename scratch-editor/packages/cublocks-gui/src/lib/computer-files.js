/**
 * Files on this computer, for the "This computer" half of the Python tab's Files
 * panel (like Thonny's).
 *
 *  - Desktop app: full access through Node (fs) and the app's own Open, Save and
 *    Choose Folder windows (ipc "cb-..." handlers in cublocks-desktop main).
 *  - Web browser: a folder the user picks with the browser's folder picker
 *    (Chrome and Edge). Other browsers can still open single files.
 *
 * A "folder" is a string path on the desktop and a {name, handle, parent} object
 * in the browser.
 */

const nodeRequire = typeof window !== 'undefined' && typeof window.require === 'function' ?
    window.require : null;

let fs = null;
let pathLib = null;
let os = null;
let ipc = null;
if (nodeRequire) {
    try {
        fs = nodeRequire('fs');
        pathLib = nodeRequire('path');
        os = nodeRequire('os');
        ipc = nodeRequire('electron').ipcRenderer;
    } catch (e) {
        fs = null;
    }
}

/** 'desktop', 'browser' (folder picker available) or 'none' */
export const computerAccess = (() => {
    if (fs && pathLib) return 'desktop';
    if (typeof window !== 'undefined' && window.showDirectoryPicker) return 'browser';
    return 'none';
})();

const FOLDER_KEY = 'cublocks:pythonComputerFolder';
const MAX_OPEN_BYTES = 1024 * 1024; // do not open huge files in the editor

const sortItems = items => items.sort((a, b) => (b.isDir - a.isDir) ||
    a.name.localeCompare(b.name, undefined, {sensitivity: 'base'}));

/* ---------- folder helpers ---------- */

/** The folder to show first (last one used, else the home folder) */
export const startFolder = () => {
    if (computerAccess !== 'desktop') return null;
    try {
        const saved = localStorage.getItem(FOLDER_KEY);
        if (saved && fs.existsSync(saved) && fs.statSync(saved).isDirectory()) return saved;
    } catch (e) {
        // ignore
    }
    return os.homedir();
};

export const rememberFolder = folder => {
    if (computerAccess !== 'desktop' || !folder) return;
    try {
        localStorage.setItem(FOLDER_KEY, folder);
    } catch (e) {
        // ignore
    }
};

export const folderName = folder => {
    if (!folder) return '';
    if (typeof folder === 'string') return pathLib.basename(folder) || folder;
    return folder.name;
};

export const folderTitle = folder => (typeof folder === 'string' ? folder : (folder && folder.name) || '');

export const parentFolder = folder => {
    if (!folder) return null;
    if (typeof folder === 'string') {
        const up = pathLib.dirname(folder);
        return up === folder ? null : up;
    }
    return folder.parent || null;
};

/** List a folder: folders first, then files. Hidden files (".name") are left out. */
export const listFolder = async folder => {
    if (typeof folder === 'string') {
        const entries = await fs.promises.readdir(folder, {withFileTypes: true});
        const items = [];
        for (const e of entries) {
            if (e.name.startsWith('.')) continue;
            const full = pathLib.join(folder, e.name);
            let isDir = e.isDirectory();
            let size = 0;
            try {
                const st = await fs.promises.stat(full);
                isDir = st.isDirectory();
                size = st.size;
            } catch (err) {
                continue; // broken link or no permission
            }
            items.push({name: e.name, isDir, size, ref: full});
        }
        return sortItems(items);
    }
    const items = [];
    for await (const [name, handle] of folder.handle.entries()) {
        if (name.startsWith('.')) continue;
        if (handle.kind === 'directory') {
            items.push({name, isDir: true, size: 0, ref: {name, handle, parent: folder}});
        } else {
            let size = 0;
            try {
                size = (await handle.getFile()).size;
            } catch (e) {
                // ignore
            }
            items.push({name, isDir: false, size, ref: handle});
        }
    }
    return sortItems(items);
};

/* ---------- files ---------- */

/** Read a file (desktop: a path; browser: a file handle). Returns {name, path, code} */
export const readComputerFile = async ref => {
    if (typeof ref === 'string') {
        const st = await fs.promises.stat(ref);
        if (st.size > MAX_OPEN_BYTES) throw new Error('This file is too big to open in the editor.');
        return {name: pathLib.basename(ref), path: ref, code: await fs.promises.readFile(ref, 'utf8')};
    }
    const file = await ref.getFile();
    if (file.size > MAX_OPEN_BYTES) throw new Error('This file is too big to open in the editor.');
    return {name: file.name, path: file.name, code: await file.text()};
};

/** Desktop only: write text to a path */
export const writeComputerFile = (filePath, text) => fs.promises.writeFile(filePath, text, 'utf8');

export const joinComputerPath = (folder, name) => pathLib.join(folder, name);

export const isComputerPath = p => computerAccess === 'desktop' && typeof p === 'string' && pathLib.isAbsolute(p);

export const exists = p => computerAccess === 'desktop' && fs.existsSync(p);

/* ---------- desktop windows (Open / Save / Choose folder) ---------- */

const invoke = async (channel, arg) => {
    if (!ipc) throw new Error('not available');
    return ipc.invoke(channel, arg);
};

/** Desktop: the app's "choose a folder" window. Returns a path or null. */
export const chooseFolderDesktop = start => invoke('cb-choose-folder', start);

/** Desktop: the app's Save window for a .py file. Returns a path or null. */
export const saveDialogDesktop = defaultPath => invoke('cb-save-python-file', defaultPath);

/** Desktop: the app's Open window for a .py file. Returns a path or null. */
export const openDialogDesktop = start => invoke('cb-open-python-file', start);

/** Browser: pick a folder to show. Returns a folder object or null if cancelled. */
export const chooseFolderBrowser = async () => {
    try {
        const handle = await window.showDirectoryPicker({mode: 'read'});
        return {name: handle.name, handle, parent: null};
    } catch (e) {
        if (e.name === 'AbortError') return null;
        throw e;
    }
};

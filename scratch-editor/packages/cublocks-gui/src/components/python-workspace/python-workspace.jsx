import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import PropTypes from 'prop-types';
import AceEditor from 'react-ace';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/theme-chrome';
import 'ace-builds/src-noconflict/ext-language_tools';

import TerminalPanel from '../terminal-panel/terminal-panel.jsx';
import {joinPath} from '../../lib/micropython-device.js';
import {
    computerAccess, startFolder, rememberFolder, folderName, folderTitle, parentFolder, listFolder,
    readComputerFile, writeComputerFile, joinComputerPath, isComputerPath,
    chooseFolderDesktop, chooseFolderBrowser, saveDialogDesktop, openDialogDesktop
} from '../../lib/computer-files.js';
import styles from './python-workspace.css';

/**
 * Python tab of Robotics mode, working like Thonny:
 *  - several files open in tabs (the first tab is the code made from the blocks)
 *  - New / Open / Save / Save As, from and to "This computer" or the "MicroPython device"
 *  - Run the current file on the board (F5) and Stop it (Ctrl+F2)
 *  - Files panel that lists the files on the board, with sizes
 *  - Shell (the board's >>> prompt) below the editor
 */

const BLOCKS_TAB_ID = 'blocks';
const PY_TYPES = [{description: 'Python files', accept: {'text/x-python': ['.py']}}];

// The desktop app (Electron) refuses the browser's "write to a file you picked"
// permission, which left an empty file behind. There, files are saved through a
// download instead: the desktop app shows its own Save window for it.
const IS_DESKTOP_APP = typeof navigator !== 'undefined' && /Electron/i.test(navigator.userAgent);
const canUsePickers = () => !IS_DESKTOP_APP && typeof window !== 'undefined' && window.showSaveFilePicker;

let nextId = 1;
const newTabId = () => `tab-${nextId++}`;

const formatSize = n => n.toLocaleString();
// "/lib/sensors" -> "lib › sensors" (nothing for the top folder)
const folderLabel = dir => dir.split('/').filter(Boolean).join(' \u203a ');

const parentDir = dir => {
    const parts = dir.split('/').filter(Boolean);
    parts.pop();
    return `/${parts.join('/')}`;
};

// Friendlier text for common board errors
const friendlyError = e => {
    const msg = (e && e.message) || String(e);
    if (/ENOENT|Errno 2/.test(msg)) return 'That file or folder does not exist on the board.';
    if (/EEXIST|Errno 17/.test(msg)) return 'A file or folder with that name already exists.';
    if (/ENOTEMPTY|Errno 39|EACCES|Errno 13/.test(msg)) return 'Only empty folders can be deleted.';
    if (/ENOSPC|Errno 28/.test(msg)) return 'The board is full. Delete some files and try again.';
    if (/refused the code|did not answer/.test(msg)) {
        return 'The board did not answer properly. Press Stop, wait a second and try again.';
    }
    // Never fill the toolbar with a long raw answer
    return msg.length > 160 ? `${msg.slice(0, 157)}…` : msg;
};

/* ---------- small inline icons (no emojis) ---------- */
const Icon = ({name}) => {
    const p = {
        width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true
    };
    switch (name) {
    case 'new': return (<svg {...p}><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" /><path d="M14 3v5h5M12 11v6M9 14h6" /></svg>);
    case 'open': return (<svg {...p}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v1H3z" /><path d="M3 10h18l-2 9H5z" /></svg>);
    case 'save': return (<svg {...p}><path d="M5 3h11l3 3v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" /><path d="M8 3v5h7V3M8 21v-7h8v7" /></svg>);
    case 'run': return (<svg {...p} fill="currentColor" stroke="none"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.4-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" /></svg>);
    case 'stop': return (<svg {...p} fill="currentColor" stroke="none"><rect x="5" y="5" width="14" height="14" rx="2.5" /></svg>);
    case 'files': return (<svg {...p}><path d="M4 4h6l2 2h8v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" /><path d="M8 12h8M8 16h5" /></svg>);
    case 'chip': return (<svg {...p}><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" /></svg>);
    case 'computer': return (<svg {...p}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>);
    case 'folder': return (<svg {...p} fill="#f6c453" stroke="#d9a520"><path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" /></svg>);
    case 'file': return (<svg {...p} stroke="#5e81ac"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" /><path d="M14 3v5h5" /></svg>);
    case 'up': return (<svg {...p}><path d="M12 19V5M5 12l7-7 7 7" /></svg>);
    case 'refresh': return (<svg {...p}><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>);
    case 'upload': return (<svg {...p}><path d="M12 16V4M7 9l5-5 5 5M5 20h14" /></svg>);
    case 'download': return (<svg {...p}><path d="M12 4v12M7 11l5 5 5-5M5 20h14" /></svg>);
    case 'trash': return (<svg {...p}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>);
    case 'blocks': return (<svg {...p}><rect x="3" y="4" width="11" height="7" rx="1.5" /><rect x="8" y="13" width="13" height="7" rx="1.5" /></svg>);
    case 'close': return (<svg {...p} width={12} height={12}><path d="M6 6l12 12M18 6L6 18" /></svg>);
    default: return null;
    }
};
Icon.propTypes = {name: PropTypes.string};

/* ---------- dialogs ---------- */

const Modal = ({title, onClose, children, wide}) => (
    <div
        className={styles.backdrop}
        onMouseDown={e => e.target === e.currentTarget && onClose()}
    >
        <div
            className={`${styles.modal} ${wide ? styles.modalWide : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label={title}
        >
            <div className={styles.modalHeader}>
                <span>{title}</span>
                <button
                    type="button"
                    className={styles.iconButton}
                    onClick={onClose}
                    aria-label="Close"
                ><Icon name="close" /></button>
            </div>
            {children}
        </div>
    </div>
);
Modal.propTypes = {children: PropTypes.node, onClose: PropTypes.func, title: PropTypes.string, wide: PropTypes.bool};

// "Where to open from?" / "Where to save to?"
const WhereDialog = ({action, isConnected, onPick, onClose}) => (
    <Modal
        title={action === 'open' ? 'Where to open from?' : 'Where to save to?'}
        onClose={onClose}
    >
        <div className={styles.whereButtons}>
            <button
                type="button"
                className={styles.whereButton}
                onClick={() => onPick('computer')}
                autoFocus
            >
                <Icon name="computer" />
                <span>{'This computer'}</span>
            </button>
            <button
                type="button"
                className={styles.whereButton}
                onClick={() => onPick('device')}
                disabled={!isConnected}
                title={isConnected ? '' : 'Connect the board first'}
            >
                <Icon name="chip" />
                <span>{'MicroPython device'}</span>
                {isConnected ? null : <small>{'Not connected'}</small>}
            </button>
        </div>
    </Modal>
);
WhereDialog.propTypes = {
    action: PropTypes.string, isConnected: PropTypes.bool, onClose: PropTypes.func, onPick: PropTypes.func
};

// Thonny's "Open from / Save to MicroPython device" dialog
const DeviceDialog = ({action, device, initialDir, initialName, onDone, onClose}) => {
    const [dir, setDir] = useState(initialDir || '/');
    const [items, setItems] = useState(null);
    const [error, setError] = useState('');
    const [name, setName] = useState(initialName || '');
    const [confirmReplace, setConfirmReplace] = useState(false);
    const inputRef = useRef(null);

    const load = useCallback(async d => {
        setItems(null);
        setError('');
        try {
            setItems(await device.listDir(d));
            setDir(d);
        } catch (e) {
            setError(friendlyError(e));
            setItems([]);
        }
    }, [device]);

    useEffect(() => {
        load(dir);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (action === 'save' && inputRef.current) inputRef.current.focus();
    }, [action]);

    const ok = () => {
        const n = name.trim();
        if (!n) return;
        if (n.includes('/')) {
            setError('Type just a file name, without "/".');
            return;
        }
        const existing = (items || []).find(i => i.name === n);
        if (action === 'open') {
            if (!existing) {
                setError('Choose a file from the list.');
                return;
            }
            if (existing.isDir) {
                load(joinPath(dir, n));
                setName('');
                return;
            }
            onDone(joinPath(dir, n));
            return;
        }
        if (existing && existing.isDir) {
            setError('That name is a folder. Choose another name.');
            return;
        }
        if (existing && !confirmReplace) {
            setConfirmReplace(true);
            return;
        }
        onDone(joinPath(dir, n));
    };

    const onKey = e => {
        if (e.key === 'Enter') {
            e.preventDefault();
            ok();
        }
    };

    return (
        <Modal
            title={action === 'open' ? 'Open from MicroPython device' : 'Save to MicroPython device'}
            onClose={onClose}
            wide
        >
            <div className={styles.deviceBox}>
                <div className={styles.deviceBoxHeader}>
                    <span className={styles.devicePath}>
                        {'MicroPython device'}
                        {dir === '/' ? null : <span className={styles.folderLabel}>{` \u203a ${folderLabel(dir)}`}</span>}
                    </span>
                    <span>
                        <button
                            type="button"
                            className={styles.iconButton}
                            onClick={() => load(parentDir(dir))}
                            disabled={dir === '/'}
                            title="Up one folder"
                        ><Icon name="up" /></button>
                        <button
                            type="button"
                            className={styles.iconButton}
                            onClick={() => load(dir)}
                            title="Refresh"
                        ><Icon name="refresh" /></button>
                    </span>
                </div>
                <div className={styles.fileTableHead}>
                    <span>{'Name'}</span>
                    <span>{'Size (bytes)'}</span>
                </div>
                <div className={styles.fileTable}>
                    {items === null ? <div className={styles.fileNote}>{'Reading the board…'}</div> : null}
                    {items && items.length === 0 && !error ?
                        <div className={styles.fileNote}>{'This folder is empty.'}</div> : null}
                    {(items || []).map(item => (
                        <button
                            type="button"
                            key={item.name}
                            className={`${styles.fileRow} ${name === item.name ? styles.fileRowSelected : ''}`}
                            onClick={() => {
                                setName(item.name);
                                setConfirmReplace(false);
                                setError('');
                            }}
                            onDoubleClick={() => {
                                if (item.isDir) {
                                    load(joinPath(dir, item.name));
                                    setName('');
                                } else if (action === 'open') {
                                    onDone(joinPath(dir, item.name));
                                } else {
                                    setName(item.name);
                                }
                            }}
                        >
                            <span className={styles.fileName}>
                                <Icon name={item.isDir ? 'folder' : 'file'} />
                                {item.name}
                            </span>
                            <span className={styles.fileSize}>{item.isDir ? '' : formatSize(item.size)}</span>
                        </button>
                    ))}
                </div>
            </div>
            {error ? <div className={styles.dialogError}>{error}</div> : null}
            {confirmReplace ? (
                <div className={styles.dialogWarn}>
                    {`"${name}" already exists on the board. Press OK again to replace it.`}
                </div>
            ) : null}
            <div className={styles.dialogFooter}>
                <label className={styles.nameLabel}>
                    {'File name:'}
                    <input
                        ref={inputRef}
                        className={styles.nameInput}
                        value={name}
                        onChange={e => {
                            setName(e.target.value);
                            setConfirmReplace(false);
                            setError('');
                        }}
                        onKeyDown={onKey}
                        spellCheck={false}
                        readOnly={action === 'open'}
                        placeholder={action === 'open' ? 'Choose a file' : 'e.g. main.py'}
                    />
                </label>
                <button
                    type="button"
                    className={`${styles.button} ${styles.buttonPrimary}`}
                    onClick={ok}
                    disabled={!name.trim()}
                >{'OK'}</button>
                <button
                    type="button"
                    className={styles.button}
                    onClick={onClose}
                >{'Cancel'}</button>
            </div>
        </Modal>
    );
};
DeviceDialog.propTypes = {
    action: PropTypes.string,
    device: PropTypes.object, // eslint-disable-line react/forbid-prop-types
    initialDir: PropTypes.string,
    initialName: PropTypes.string,
    onClose: PropTypes.func,
    onDone: PropTypes.func
};

/* ---------- Files panel (Thonny: View > Files) ----------
   Two halves with a divider you can drag: the "MicroPython device" on top and
   "This computer" below. */

// One list of files (used by both halves)
const FileList = ({items, selected, emptyText, onPick}) => (
    <React.Fragment>
        {items && items.length === 0 ? <div className={styles.fileNote}>{emptyText}</div> : null}
        {(items || []).map(item => (
            <button
                type="button"
                key={item.name}
                className={`${styles.fileRow} ${selected === item.name ? styles.fileRowSelected : ''}`}
                onClick={() => onPick(item)}
                title={item.isDir ? 'Open the folder' : 'Show this file in the editor'}
            >
                <span className={styles.fileName}>
                    <Icon name={item.isDir ? 'folder' : 'file'} />
                    {item.name}
                </span>
                <span className={styles.fileSize}>{item.isDir ? '' : formatSize(item.size)}</span>
            </button>
        ))}
    </React.Fragment>
);
FileList.propTypes = {
    emptyText: PropTypes.string,
    items: PropTypes.arrayOf(PropTypes.object), // eslint-disable-line react/forbid-prop-types
    onPick: PropTypes.func,
    selected: PropTypes.string
};

// Bottom half: files on this computer
const ComputerPane = ({folder, onFolderChange, refreshKey, canUpload, boardNames, onItems, onOpen, onUpload,
    onMessage}) => {
    const [items, setItems] = useState(null);
    const [selected, setSelected] = useState(null);
    const [confirmUpload, setConfirmUpload] = useState(false);

    const load = useCallback(async f => {
        if (!f) return;
        setItems(null);
        try {
            const list = await listFolder(f);
            setItems(list);
            onItems(list.map(i => i.name));
        } catch (e) {
            onMessage(`Could not read that folder: ${friendlyError(e)}`, true);
            setItems([]);
            onItems([]);
        }
    }, [onMessage, onItems]);

    useEffect(() => {
        setSelected(null);
        setConfirmUpload(false);
        load(folder);
    }, [folder, refreshKey]); // eslint-disable-line react-hooks/exhaustive-deps

    const chooseFolder = async () => {
        try {
            const picked = computerAccess === 'desktop' ?
                await chooseFolderDesktop(folder) :
                await chooseFolderBrowser();
            if (picked) onFolderChange(picked);
        } catch (e) {
            onMessage(computerAccess === 'desktop' ?
                'Choosing a folder needs the updated desktop app. Restart it after building.' :
                friendlyError(e), true);
        }
    };

    const pick = item => {
        setConfirmUpload(false);
        if (item.isDir) {
            onFolderChange(item.ref);
            return;
        }
        setSelected(item);
        onOpen(item.ref);
    };

    const upload = () => {
        if (!selected) return;
        if (boardNames.includes(selected.name) && !confirmUpload) {
            setConfirmUpload(true);
            return;
        }
        setConfirmUpload(false);
        onUpload(selected.ref, selected.name);
    };

    const up = parentFolder(folder);

    return (
        <div className={styles.pane}>
            <div className={styles.filesHeader}>
                <span className={styles.filesTitle}>
                    <Icon name="computer" />
                    {'This computer'}
                </span>
                <span>
                    <button
                        type="button"
                        className={styles.iconButton}
                        onClick={chooseFolder}
                        disabled={computerAccess === 'none'}
                        title="Choose a folder"
                    ><Icon name="open" /></button>
                    <button
                        type="button"
                        className={styles.iconButton}
                        onClick={() => load(folder)}
                        disabled={!folder}
                        title="Refresh"
                    ><Icon name="refresh" /></button>
                </span>
            </div>
            {folder ? (
                <button
                    type="button"
                    className={styles.filesPath}
                    onClick={() => up && onFolderChange(up)}
                    disabled={!up}
                    title={up ? `${folderTitle(folder)} (click to go to the folder above)` : folderTitle(folder)}
                >
                    {up ? <Icon name="up" /> : <Icon name="folder" />}
                    {folderName(folder)}
                </button>
            ) : null}
            <div className={styles.filesList}>
                {!folder && computerAccess === 'browser' ? (
                    <div className={styles.fileNote}>
                        {'Choose a folder on this computer to see its files.'}
                        <button
                            type="button"
                            className={`${styles.button} ${styles.noteButton}`}
                            onClick={chooseFolder}
                        >{'Choose folder'}</button>
                    </div>
                ) : null}
                {!folder && computerAccess === 'none' ? (
                    <div className={styles.fileNote}>
                        {'This browser cannot show folders. Use Open to open a file, or use Chrome or Edge.'}
                    </div>
                ) : null}
                {folder && items === null ? <div className={styles.fileNote}>{'Reading…'}</div> : null}
                {folder ? (
                    <FileList
                        items={items}
                        selected={selected && selected.name}
                        emptyText="This folder is empty."
                        onPick={pick}
                    />
                ) : null}
            </div>
            <div className={styles.filesFooter}>
                <button
                    type="button"
                    className={`${styles.button} ${confirmUpload ? styles.buttonDanger : ''}`}
                    disabled={!selected || !canUpload}
                    onClick={upload}
                    title={canUpload ? 'Copy the selected file to the board folder shown above' : 'Connect the board first'}
                >
                    <Icon name="upload" />
                    {confirmUpload ? 'Replace on board?' : 'Upload to board'}
                </button>
            </div>
        </div>
    );
};
ComputerPane.propTypes = {
    boardNames: PropTypes.arrayOf(PropTypes.string),
    canUpload: PropTypes.bool,
    folder: PropTypes.any, // eslint-disable-line react/forbid-prop-types
    onFolderChange: PropTypes.func,
    onItems: PropTypes.func,
    onMessage: PropTypes.func,
    onOpen: PropTypes.func,
    onUpload: PropTypes.func,
    refreshKey: PropTypes.number
};

// Top half: files on the board
const DevicePane = ({device, isConnected, dir, onDirChange, refreshKey, onItems, canDownload, computerNames,
    onOpen, onDownload, onMessage}) => {
    const [items, setItems] = useState(null);
    const [selected, setSelected] = useState('');
    const [confirm, setConfirm] = useState('');

    const load = useCallback(async d => {
        if (!device) return;
        setItems(null);
        try {
            const list = await device.listDir(d);
            setItems(list);
            onItems(list);
            onDirChange(d);
        } catch (e) {
            onMessage(friendlyError(e), true);
            setItems([]);
        }
    }, [device, onMessage, onItems, onDirChange]);

    useEffect(() => {
        if (isConnected && device) {
            load(dir);
        } else {
            setItems(null);
            onItems([]);
        }
    }, [isConnected, device, refreshKey]); // eslint-disable-line react-hooks/exhaustive-deps

    const selectedItem = (items || []).find(i => i.name === selected);

    const pick = item => {
        setSelected(item.name);
        setConfirm('');
        if (item.isDir) {
            setSelected('');
            load(joinPath(dir, item.name));
        } else {
            onOpen(joinPath(dir, item.name));
        }
    };

    const doDelete = async () => {
        if (!selectedItem) return;
        if (confirm !== 'delete') {
            setConfirm('delete');
            return;
        }
        setConfirm('');
        try {
            await device.remove(joinPath(dir, selectedItem.name), selectedItem.isDir);
            onMessage(`Deleted ${selectedItem.name} from the board.`);
            setSelected('');
            load(dir);
        } catch (e) {
            onMessage(friendlyError(e), true);
        }
    };

    const download = () => {
        if (!selectedItem || selectedItem.isDir) return;
        if (computerNames.includes(selectedItem.name) && confirm !== 'download') {
            setConfirm('download');
            return;
        }
        setConfirm('');
        onDownload(joinPath(dir, selectedItem.name), selectedItem.name);
    };

    return (
        <div className={styles.pane}>
            <div className={styles.filesHeader}>
                <span className={styles.filesTitle}>
                    <Icon name="chip" />
                    {'MicroPython device'}
                </span>
                <span>
                    <button
                        type="button"
                        className={styles.iconButton}
                        onClick={() => load(dir)}
                        disabled={!isConnected}
                        title="Refresh"
                    ><Icon name="refresh" /></button>
                </span>
            </div>
            {isConnected && dir !== '/' ? (
                <button
                    type="button"
                    className={styles.filesPath}
                    onClick={() => load(parentDir(dir))}
                    title="Back to the folder above"
                >
                    <Icon name="up" />
                    {folderLabel(dir)}
                </button>
            ) : null}
            <div className={styles.filesList}>
                {!isConnected ? (
                    <div className={styles.fileNote}>{'Connect the board to see its files.'}</div>
                ) : null}
                {isConnected && items === null ? <div className={styles.fileNote}>{'Reading the board…'}</div> : null}
                {isConnected ? (
                    <FileList
                        items={items}
                        selected={selected}
                        emptyText="No files."
                        onPick={pick}
                    />
                ) : null}
            </div>
            <div className={styles.filesFooter}>
                {canDownload ? (
                    <button
                        type="button"
                        className={`${styles.button} ${confirm === 'download' ? styles.buttonDanger : ''}`}
                        disabled={!selectedItem || selectedItem.isDir}
                        onClick={download}
                        title="Copy the selected file to the computer folder shown below"
                    >
                        <Icon name="download" />
                        {confirm === 'download' ? 'Replace on computer?' : 'Download'}
                    </button>
                ) : null}
                <button
                    type="button"
                    className={`${styles.button} ${confirm === 'delete' ? styles.buttonDanger : ''}`}
                    disabled={!selectedItem}
                    onClick={doDelete}
                    title="Delete from the board"
                >
                    <Icon name="trash" />
                    {confirm === 'delete' ? 'Sure? Click again' : 'Delete'}
                </button>
            </div>
        </div>
    );
};
DevicePane.propTypes = {
    canDownload: PropTypes.bool,
    computerNames: PropTypes.arrayOf(PropTypes.string),
    device: PropTypes.object, // eslint-disable-line react/forbid-prop-types
    dir: PropTypes.string,
    isConnected: PropTypes.bool,
    onDirChange: PropTypes.func,
    onDownload: PropTypes.func,
    onItems: PropTypes.func,
    onMessage: PropTypes.func,
    onOpen: PropTypes.func,
    refreshKey: PropTypes.number
};

// The two halves with a draggable divider between them
const SPLIT_KEY = 'cublocks:pythonFilesSplit';
const FilesPanel = ({top, bottom}) => {
    const [split, setSplit] = useState(() => {
        try {
            const v = parseFloat(localStorage.getItem(SPLIT_KEY));
            if (v > 0.15 && v < 0.85) return v;
        } catch (e) {
            // ignore
        }
        return 0.55; // board half a little bigger by default
    });
    const boxRef = useRef(null);

    const startDrag = e => {
        e.preventDefault();
        const box = boxRef.current.getBoundingClientRect();
        const move = ev => {
            const y = (ev.touches ? ev.touches[0].clientY : ev.clientY) - box.top;
            setSplit(Math.min(0.85, Math.max(0.15, y / box.height)));
        };
        const end = () => {
            window.removeEventListener('mousemove', move);
            window.removeEventListener('mouseup', end);
            window.removeEventListener('touchmove', move);
            window.removeEventListener('touchend', end);
            setSplit(v => {
                try {
                    localStorage.setItem(SPLIT_KEY, String(v));
                } catch (err) {
                    // ignore
                }
                return v;
            });
        };
        window.addEventListener('mousemove', move);
        window.addEventListener('mouseup', end);
        window.addEventListener('touchmove', move);
        window.addEventListener('touchend', end);
    };

    const nudge = e => {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            setSplit(v => Math.min(0.85, Math.max(0.15, v + (e.key === 'ArrowUp' ? -0.05 : 0.05))));
        }
    };

    return (
        <div
            className={styles.filesPanel}
            ref={boxRef}
        >
            <div
                className={styles.paneBox}
                style={{flexBasis: `${split * 100}%`}}
            >{top}</div>
            <div
                className={styles.divider}
                role="separator"
                aria-orientation="horizontal"
                aria-label="Drag to resize"
                tabIndex={0}
                onMouseDown={startDrag}
                onTouchStart={startDrag}
                onKeyDown={nudge}
                title="Drag to resize"
            ><span /></div>
            <div
                className={styles.paneBox}
                style={{flexBasis: `${(1 - split) * 100}%`}}
            >{bottom}</div>
        </div>
    );
};
FilesPanel.propTypes = {bottom: PropTypes.node, top: PropTypes.node};

/* ---------- main component ---------- */

const PythonWorkspace = ({
    blocksCode,
    onBlocksCodeChange,
    device,
    isConnected,
    connectionStatus,
    terminalOutput,
    onAppendTerminal,
    onClearTerminal,
    onConnect,
    onSendCommand,
    onStopBoard,
    onResetBoard,
    onUploaded
}) => {
    // Tell the app (for the usage dashboard) that a file went onto the board
    const reportUpload = (name, code) => {
        if (!onUploaded) return;
        try {
            onUploaded(name, code);
        } catch (e) {
            // telemetry must never break an upload
        }
    };
    const [tabs, setTabs] = useState(() => [{
        id: BLOCKS_TAB_ID, name: 'From blocks', location: 'blocks', path: null, code: '', savedCode: ''
    }]);
    const [activeId, setActiveId] = useState(BLOCKS_TAB_ID);
    const [dialog, setDialog] = useState(null);
    const [showFiles, setShowFiles] = useState(true);
    const [filesRefresh, setFilesRefresh] = useState(0);
    const [computerRefresh, setComputerRefresh] = useState(0);
    const [computerFolder, setComputerFolder] = useState(() => startFolder());
    const [computerNames, setComputerNames] = useState([]);
    const [deviceDir, setDeviceDir] = useState('/');
    const [boardNames, setBoardNames] = useState([]);
    const [running, setRunning] = useState(false);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState({text: '', error: false});
    const fileInputRef = useRef(null);
    const tabsRef = useRef(null);
    const untitledCount = useRef(0);

    const activeTab = tabs.find(t => t.id === activeId) || tabs[0];

    // Keep the tab you are working on in view when there are many tabs
    useEffect(() => {
        const row = tabsRef.current;
        const tab = row && row.querySelector('[aria-selected="true"]');
        if (tab && tab.scrollIntoView) tab.scrollIntoView({block: 'nearest', inline: 'nearest'});
    }, [activeId, tabs.length]);

    // The mouse wheel scrolls the tab row sideways
    const onTabsWheel = e => {
        const row = tabsRef.current;
        if (!row || row.scrollWidth <= row.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        row.scrollLeft += e.deltaY;
    };

    const showMessage = useCallback((text, error = false) => setMessage({text, error}), []);

    // Keep the "From blocks" tab in step with the blocks
    useEffect(() => {
        setTabs(prev => prev.map(t => (t.id === BLOCKS_TAB_ID ? {...t, code: blocksCode, savedCode: blocksCode} : t)));
    }, [blocksCode]);

    const updateTab = (id, changes) => setTabs(prev => prev.map(t => (t.id === id ? {...t, ...changes} : t)));

    const isDirty = t => t.location !== 'blocks' && t.code !== t.savedCode;

    const tabTitle = t => {
        if (t.location === 'device') return `[ ${t.name} ]`; // Thonny marks board files like this
        return t.name;
    };

    const onEditorChange = code => {
        if (activeTab.id === BLOCKS_TAB_ID) {
            updateTab(BLOCKS_TAB_ID, {code});
            onBlocksCodeChange(code);
        } else {
            updateTab(activeTab.id, {code});
        }
    };

    /* ----- New ----- */
    const newFile = () => {
        untitledCount.current += 1;
        const tab = {
            id: newTabId(),
            name: `untitled ${untitledCount.current}`,
            location: null,
            path: null,
            code: '',
            savedCode: ''
        };
        setTabs(prev => [...prev, tab]);
        setActiveId(tab.id);
    };

    // Open (or switch to) a tab for a file
    const openTab = (name, location, path, code, handle) => {
        const existing = tabs.find(t => t.location === location && t.path && t.path === path);
        if (existing) {
            updateTab(existing.id, {code, savedCode: code, handle});
            setActiveId(existing.id);
            return;
        }
        const tab = {id: newTabId(), name, location, path, code, savedCode: code, handle};
        setTabs(prev => [...prev, tab]);
        setActiveId(tab.id);
    };

    /* ----- Open ----- */
    // Open a file shown in the "This computer" half (a path or a file handle)
    const openComputerRef = async ref => {
        try {
            const file = await readComputerFile(ref);
            openTab(file.name, 'computer', file.path, file.code, typeof ref === 'string' ? null : ref);
            showMessage(`Opened ${file.name} from this computer.`);
        } catch (e) {
            showMessage(friendlyError(e), true);
        }
    };

    const openFromComputer = async () => {
        if (computerAccess === 'desktop') {
            try {
                const picked = await openDialogDesktop(typeof computerFolder === 'string' ? computerFolder : null);
                if (picked) await openComputerRef(picked);
                return;
            } catch (e) {
                // Older desktop app without the Open window: use the file chooser below
            }
        }
        if (canUsePickers() && window.showOpenFilePicker) {
            try {
                const [handle] = await window.showOpenFilePicker({types: PY_TYPES, excludeAcceptAllOption: false});
                const file = await handle.getFile();
                openTab(file.name, 'computer', file.name, await file.text(), handle);
                showMessage(`Opened ${file.name} from this computer.`);
            } catch (e) {
                if (e.name !== 'AbortError') showMessage(friendlyError(e), true);
            }
            return;
        }
        if (fileInputRef.current) fileInputRef.current.click();
    };

    const onFileInput = async e => {
        const file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        openTab(file.name, 'computer', file.name, await file.text(), null);
        showMessage(`Opened ${file.name} from this computer.`);
    };

    const openFromDevice = async path => {
        setDialog(null);
        if (running) {
            showMessage('A program is running on the board. Press Stop first.', true);
            return;
        }
        setBusy(true);
        showMessage(`Opening ${path} from the board…`);
        try {
            const code = await device.readFile(path);
            openTab(path.split('/').pop(), 'device', path, code, null);
            showMessage(`Opened ${path} from the board.`);
        } catch (e) {
            showMessage(friendlyError(e), true);
        } finally {
            setBusy(false);
        }
    };

    /* ----- Save ----- */
    const saveToComputer = async (tab, saveAs) => {
        const suggested = tab.location === 'blocks' ? 'main.py' :
            (tab.name.endsWith('.py') ? tab.name : `${tab.name.replace(/\s+/g, '_')}.py`);
        // Desktop app: write the file directly (Save) or after the app's Save window (Save as)
        if (computerAccess === 'desktop') {
            try {
                let target = !saveAs && tab.location === 'computer' && isComputerPath(tab.path) ? tab.path : null;
                if (!target) {
                    const folder = typeof computerFolder === 'string' ? computerFolder : null;
                    target = await saveDialogDesktop(folder ? joinComputerPath(folder, suggested) : suggested);
                    if (!target) return; // cancelled
                }
                await writeComputerFile(target, tab.code);
                const name = target.split(/[\\/]/).pop();
                if (tab.location !== 'blocks') {
                    updateTab(tab.id, {name, location: 'computer', path: target, savedCode: tab.code, handle: null});
                }
                setComputerRefresh(n => n + 1);
                showMessage(`Saved ${name} on this computer.`);
                return;
            } catch (e) {
                if (!/not available|No handler/.test(String(e && e.message))) {
                    showMessage(friendlyError(e), true);
                    return;
                }
                // Older desktop app without the Save window: use the download below
            }
        }
        try {
            let handle = !saveAs && tab.location === 'computer' ? tab.handle : null;
            if (!handle && canUsePickers()) {
                handle = await window.showSaveFilePicker({suggestedName: suggested, types: PY_TYPES});
            }
            if (handle) {
                try {
                    const writable = await handle.createWritable();
                    await writable.write(tab.code);
                    await writable.close();
                    if (tab.location !== 'blocks') {
                        updateTab(tab.id, {
                            name: handle.name, location: 'computer', path: handle.name, savedCode: tab.code, handle
                        });
                    }
                    showMessage(`Saved ${handle.name} on this computer.`);
                    return;
                } catch (e) {
                    // Writing was refused: fall back to a download below
                    if (e.name === 'AbortError') throw e;
                }
            }
            // Desktop app and older browsers: save through a download. The desktop
            // app opens its Save window for it.
            const url = URL.createObjectURL(new Blob([tab.code], {type: 'text/x-python'}));
            const a = document.createElement('a');
            a.href = url;
            a.download = suggested;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            if (tab.location !== 'blocks') {
                updateTab(tab.id, {name: suggested, location: 'computer', path: suggested, savedCode: tab.code});
            }
            showMessage(IS_DESKTOP_APP ?
                `Choose where to save ${suggested} in the window that opened.` :
                `Downloaded ${suggested} to this computer.`);
        } catch (e) {
            if (e.name !== 'AbortError') showMessage(friendlyError(e), true);
        }
    };

    const saveToDevice = async (tab, path) => {
        setDialog(null);
        setBusy(true);
        showMessage(`Saving ${path} to the board…`);
        try {
            await device.writeFile(path, tab.code, p => showMessage(`Saving ${path} to the board… ${p}%`));
            if (tab.location !== 'blocks') {
                updateTab(tab.id, {name: path.split('/').pop(), location: 'device', path, savedCode: tab.code});
            }
            setFilesRefresh(n => n + 1);
            reportUpload(path.split('/').pop(), tab.code);
            showMessage(path === '/main.py' ?
                'Saved main.py to the board. It will run every time the board starts.' :
                `Saved ${path} to the board.`);
        } catch (e) {
            showMessage(friendlyError(e), true);
        } finally {
            setBusy(false);
        }
    };

    const save = (saveAs = false) => {
        const tab = activeTab;
        if (!saveAs && tab.location === 'device' && tab.path) {
            if (!isConnected) {
                showMessage('Connect the board to save this file.', true);
                return;
            }
            saveToDevice(tab, tab.path);
            return;
        }
        if (!saveAs && tab.location === 'computer' && (tab.handle || isComputerPath(tab.path))) {
            saveToComputer(tab, false);
            return;
        }
        setDialog({type: 'where', action: 'save'});
    };

    const pickWhere = where => {
        const action = dialog.action;
        if (where === 'computer') {
            setDialog(null);
            if (action === 'open') openFromComputer();
            else saveToComputer(activeTab, true);
            return;
        }
        const tab = activeTab;
        let initialName = '';
        let initialDir = '/';
        if (action === 'save') {
            if (tab.location === 'blocks') {
                initialName = 'main.py';
            } else if (tab.location === 'device' && tab.path) {
                initialName = tab.path.split('/').pop();
                initialDir = parentDir(tab.path);
            } else if (tab.name.endsWith('.py')) {
                initialName = tab.name;
            }
        }
        setDialog({type: 'device', action, initialName, initialDir});
    };

    /* ----- Copy between this computer and the board ----- */
    const uploadToBoard = async (ref, name) => {
        if (!device || !isConnected) return;
        const target = joinPath(deviceDir, name);
        setBusy(true);
        showMessage(`Uploading ${name} to the board…`);
        try {
            const file = await readComputerFile(ref);
            await device.writeFile(target, file.code, pct => showMessage(`Uploading ${name} to the board… ${pct}%`));
            setFilesRefresh(n => n + 1);
            reportUpload(name, file.code);
            showMessage(`Uploaded ${name} to the board (${target}).`);
        } catch (e) {
            showMessage(friendlyError(e), true);
        } finally {
            setBusy(false);
        }
    };

    const downloadToComputer = async (boardPath, name) => {
        if (computerAccess !== 'desktop' || typeof computerFolder !== 'string') return;
        setBusy(true);
        showMessage(`Downloading ${name} from the board…`);
        try {
            const code = await device.readFile(boardPath);
            await writeComputerFile(joinComputerPath(computerFolder, name), code);
            setComputerRefresh(n => n + 1);
            showMessage(`Downloaded ${name} to ${folderName(computerFolder)}.`);
        } catch (e) {
            showMessage(friendlyError(e), true);
        } finally {
            setBusy(false);
        }
    };

    const onBoardItems = useCallback(list => setBoardNames(list.map(i => i.name)), []);

    const changeComputerFolder = useCallback(folder => {
        setComputerFolder(folder);
        rememberFolder(typeof folder === 'string' ? folder : null);
    }, []);

    /* ----- Close tab ----- */
    const closeTab = (id, force = false) => {
        if (id === BLOCKS_TAB_ID) return;
        const tab = tabs.find(t => t.id === id);
        if (tab && isDirty(tab) && !force) {
            setDialog({type: 'close', tabId: id});
            return;
        }
        setDialog(null);
        setTabs(prev => {
            const rest = prev.filter(t => t.id !== id);
            if (activeId === id) {
                const i = prev.findIndex(t => t.id === id);
                setActiveId((rest[i - 1] || rest[0]).id);
            }
            return rest;
        });
    };

    /* ----- Run / Stop ----- */
    const run = async () => {
        if (!isConnected || !device) {
            showMessage('Connect the board first (Connect button in the Shell).', true);
            return;
        }
        if (running || busy) return;
        const tab = activeTab;
        const hasCode = tab.code.split('\n').some(l => l.trim() && !l.trim().startsWith('#'));
        if (!hasCode) {
            showMessage(tab.location === 'blocks' ?
                'There is no code from blocks yet. Add blocks, or click a file on the left to open it.' :
                'This file has no code to run yet.', true);
            return;
        }
        setRunning(true);
        let printed = false;
        showMessage(`Running ${tab.name} on the board… Press Stop to end it.`);
        onAppendTerminal(`%Run ${tab.path || tab.name}\n`);
        try {
            await device.run(tab.code, text => {
                if (text.trim()) printed = true;
                onAppendTerminal(text.replace(/\r\n/g, '\n'));
            });
            showMessage(printed ?
                `${tab.name} finished.` :
                `${tab.name} finished. It did not print anything (a module like motor_module.py only defines functions).`);
        } catch (e) {
            showMessage(friendlyError(e), true);
        } finally {
            onAppendTerminal('>>> ');
            setRunning(false);
        }
    };

    const stop = async () => {
        if (running && device) {
            await device.stop();
            showMessage('Stopped.');
        } else {
            onStopBoard();
        }
    };

    /* ----- Keyboard shortcuts (like Thonny) ----- */
    const onKeyDown = e => {
        const ctrl = e.ctrlKey || e.metaKey;
        const key = e.key.toLowerCase();
        let handled = true;
        if (e.key === 'F5') run();
        else if (e.key === 'F2' && ctrl) stop();
        else if (ctrl && key === 's') save(e.shiftKey);
        else if (ctrl && key === 'o') setDialog({type: 'where', action: 'open'});
        else if (ctrl && key === 'n') newFile();
        else handled = false;
        if (handled) {
            e.preventDefault();
            e.stopPropagation();
        }
    };

    // Ace keeps the first version of its commands, so they call through refs
    const actionsRef = useRef({});
    actionsRef.current = {save, run};

    const locked = busy || running;
    const where = {
        blocks: 'Made from your blocks. Changing blocks updates this code.',
        computer: 'File on this computer',
        device: 'File on the board',
        null: 'Not saved yet'
    }[activeTab.location];

    const editorOptions = useMemo(() => ({
        enableBasicAutocompletion: true,
        enableLiveAutocompletion: true,
        showLineNumbers: true,
        tabSize: 4,
        useSoftTabs: true
    }), []);

    return (
        <div
            className={styles.workspace}
            onKeyDown={onKeyDown}
        >
            {/* ---------- Toolbar ---------- */}
            <div className={styles.toolbar}>
                <div className={styles.toolGroup}>
                    <button
                        type="button"
                        className={styles.tool}
                        onClick={newFile}
                        title="New file (Ctrl+N)"
                    ><Icon name="new" /><span>{'New'}</span></button>
                    <button
                        type="button"
                        className={styles.tool}
                        onClick={() => setDialog({type: 'where', action: 'open'})}
                        disabled={locked}
                        title="Open a file (Ctrl+O)"
                    ><Icon name="open" /><span>{'Open'}</span></button>
                    <button
                        type="button"
                        className={styles.tool}
                        onClick={() => save(false)}
                        disabled={locked}
                        title="Save (Ctrl+S)"
                    ><Icon name="save" /><span>{'Save'}</span></button>
                    <button
                        type="button"
                        className={styles.tool}
                        onClick={() => save(true)}
                        disabled={locked}
                        title="Save as… (Ctrl+Shift+S)"
                    ><span>{'Save as'}</span></button>
                </div>
                <div className={styles.toolGroup}>
                    <button
                        type="button"
                        className={`${styles.tool} ${styles.toolRun}`}
                        onClick={run}
                        disabled={locked || !isConnected}
                        title={isConnected ? 'Run this file on the board (F5)' : 'Connect the board first'}
                    ><Icon name="run" /><span>{'Run'}</span></button>
                    <button
                        type="button"
                        className={`${styles.tool} ${styles.toolStop}`}
                        onClick={stop}
                        disabled={!isConnected}
                        title="Stop the program on the board (Ctrl+F2)"
                    ><Icon name="stop" /><span>{'Stop'}</span></button>
                </div>
                <div className={styles.toolGroup}>
                    <button
                        type="button"
                        className={`${styles.tool} ${showFiles ? styles.toolOn : ''}`}
                        onClick={() => setShowFiles(v => !v)}
                        title="Show or hide the files on the board"
                    ><Icon name="files" /><span>{'Files'}</span></button>
                </div>
                <div className={`${styles.message} ${message.error ? styles.messageError : ''}`}>
                    {message.text}
                </div>
            </div>

            <div className={styles.main}>
                {showFiles ? (
                    <FilesPanel
                        top={
                            <DevicePane
                                device={device}
                                isConnected={isConnected}
                                dir={deviceDir}
                                onDirChange={setDeviceDir}
                                refreshKey={filesRefresh}
                                onItems={onBoardItems}
                                canDownload={computerAccess === 'desktop' && typeof computerFolder === 'string' &&
                                    !locked}
                                computerNames={computerNames}
                                onOpen={openFromDevice}
                                onDownload={downloadToComputer}
                                onMessage={showMessage}
                            />
                        }
                        bottom={
                            <ComputerPane
                                folder={computerFolder}
                                onFolderChange={changeComputerFolder}
                                refreshKey={computerRefresh}
                                canUpload={isConnected && Boolean(device) && !locked}
                                boardNames={boardNames}
                                onItems={setComputerNames}
                                onOpen={openComputerRef}
                                onUpload={uploadToBoard}
                                onMessage={showMessage}
                            />
                        }
                    />
                ) : null}

                <div className={styles.editorColumn}>
                    {/* ---------- File tabs ---------- */}
                    {/* data-tabs: the page's main tab bar (react-tabs) would otherwise
                        treat a click on these file tabs as a click on its own tabs
                        and jump to the Code tab. */}
                    <div
                        className={styles.fileTabs}
                        role="tablist"
                        data-tabs="true"
                        ref={tabsRef}
                        onWheel={onTabsWheel}
                    >
                        {tabs.map(t => (
                            <div
                                key={t.id}
                                role="tab"
                                aria-selected={t.id === activeTab.id}
                                tabIndex={0}
                                className={`${styles.fileTab} ${t.id === activeTab.id ? styles.fileTabActive : ''}`}
                                onClick={() => setActiveId(t.id)}
                                onKeyDown={e => e.key === 'Enter' && setActiveId(t.id)}
                                onAuxClick={e => e.button === 1 && closeTab(t.id)}
                                title={t.path || t.name}
                            >
                                {t.location === 'blocks' ? <Icon name="blocks" /> : null}
                                <span className={styles.tabLabel}>{tabTitle(t)}{isDirty(t) ? ' *' : ''}</span>
                                {t.id === BLOCKS_TAB_ID ? null : (
                                    <button
                                        type="button"
                                        className={styles.tabClose}
                                        onClick={e => {
                                            e.stopPropagation();
                                            closeTab(t.id);
                                        }}
                                        aria-label={`Close ${t.name}`}
                                    ><Icon name="close" /></button>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className={styles.editorInfo}>{where}</div>

                    {/* ---------- Editor ---------- */}
                    <div className={styles.editor}>
                        <AceEditor
                            key={activeTab.id}
                            mode="python"
                            theme="chrome"
                            value={activeTab.code}
                            onChange={onEditorChange}
                            name={`python-editor-${activeTab.id}`}
                            width="100%"
                            height="100%"
                            fontSize={15}
                            showPrintMargin={false}
                            setOptions={editorOptions}
                            commands={[
                                // Let the workspace handle these shortcuts instead of Ace
                                {name: 'cbSave', bindKey: {win: 'Ctrl-S', mac: 'Command-S'}, exec: () => actionsRef.current.save(false)},
                                {name: 'cbSaveAs', bindKey: {win: 'Ctrl-Shift-S', mac: 'Command-Shift-S'}, exec: () => actionsRef.current.save(true)},
                                {name: 'cbRun', bindKey: {win: 'F5', mac: 'F5'}, exec: () => actionsRef.current.run()}
                            ]}
                        />
                    </div>

                    {/* ---------- Shell ---------- */}
                    <div className={styles.shell}>
                        <TerminalPanel
                            compact
                            title="Shell"
                            output={terminalOutput}
                            isConnected={isConnected}
                            status={running ? 'Running…' : connectionStatus}
                            inputLocked={locked}
                            onConnect={onConnect}
                            onSendCommand={onSendCommand}
                            onStop={stop}
                            onReset={onResetBoard}
                            onClear={onClearTerminal}
                        />
                    </div>
                </div>
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept=".py,.txt,text/x-python,text/plain"
                className={styles.hiddenInput}
                onChange={onFileInput}
            />

            {dialog && dialog.type === 'where' ? (
                <WhereDialog
                    action={dialog.action}
                    isConnected={isConnected && Boolean(device)}
                    onPick={pickWhere}
                    onClose={() => setDialog(null)}
                />
            ) : null}
            {dialog && dialog.type === 'device' ? (
                <DeviceDialog
                    action={dialog.action}
                    device={device}
                    initialDir={dialog.initialDir}
                    initialName={dialog.initialName}
                    onClose={() => setDialog(null)}
                    onDone={path => (dialog.action === 'open' ?
                        openFromDevice(path) :
                        saveToDevice(activeTab, path))}
                />
            ) : null}
            {dialog && dialog.type === 'close' ? (
                <Modal
                    title="Close without saving?"
                    onClose={() => setDialog(null)}
                >
                    <p className={styles.dialogText}>
                        {`"${(tabs.find(t => t.id === dialog.tabId) || {}).name}" has changes that are not saved.`}
                    </p>
                    <div className={styles.dialogFooter}>
                        <span />
                        <button
                            type="button"
                            className={`${styles.button} ${styles.buttonDanger}`}
                            onClick={() => closeTab(dialog.tabId, true)}
                        >{'Close without saving'}</button>
                        <button
                            type="button"
                            className={styles.button}
                            onClick={() => setDialog(null)}
                            autoFocus
                        >{'Cancel'}</button>
                    </div>
                </Modal>
            ) : null}
        </div>
    );
};

PythonWorkspace.propTypes = {
    blocksCode: PropTypes.string,
    connectionStatus: PropTypes.string,
    device: PropTypes.object, // eslint-disable-line react/forbid-prop-types
    isConnected: PropTypes.bool,
    onAppendTerminal: PropTypes.func.isRequired,
    onBlocksCodeChange: PropTypes.func.isRequired,
    onClearTerminal: PropTypes.func.isRequired,
    onConnect: PropTypes.func.isRequired,
    onResetBoard: PropTypes.func.isRequired,
    onSendCommand: PropTypes.func.isRequired,
    onStopBoard: PropTypes.func.isRequired,
    onUploaded: PropTypes.func,
    terminalOutput: PropTypes.string
};

export default PythonWorkspace;

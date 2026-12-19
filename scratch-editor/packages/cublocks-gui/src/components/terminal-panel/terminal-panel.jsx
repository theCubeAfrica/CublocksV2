import React, {useEffect, useRef, useState} from 'react';
import PropTypes from 'prop-types';
import styles from './terminal-panel.css';

// Colour the output like Thonny's Shell: purple >>> prompt, black for what was
// typed, blue for what the program printed, red for errors, grey for board info.
const ERROR_LINE = /^[A-Za-z_][A-Za-z0-9_.]*(Error|Exception|Interrupt|Exit)\b/;
const INFO_LINE = /^(MicroPython v|Type "help\(\)"|MPY: soft reboot|Connected to ESP32!|\[Disconnected\]|raw REPL)/;

const colourOutput = (text, styles) => {
    const lines = text.replace(/\r\n?/g, '\n').split('\n');
    let inTraceback = false;
    return lines.map((line, i) => {
        const end = i < lines.length - 1 ? '\n' : '';
        if (line.startsWith('>>>')) {
            inTraceback = false;
            return (
                <span key={i}>
                    <span className={styles.outPrompt}>{'>>>'}</span>
                    <span className={styles.outInput}>{line.slice(3)}{end}</span>
                </span>
            );
        }
        let kind = 'outStdout';
        if (line.startsWith('Traceback (most recent call last)')) {
            inTraceback = true;
            kind = 'outError';
        } else if (inTraceback) {
            kind = 'outError';
            if (!line.startsWith(' ')) inTraceback = false; // last line: the error itself
        } else if (ERROR_LINE.test(line)) {
            kind = 'outError';
        } else if (INFO_LINE.test(line) || line.startsWith('%Run')) {
            kind = line.startsWith('%Run') ? 'outInput' : 'outInfo';
        }
        return <span key={i} className={styles[kind]}>{line}{end}</span>;
    });
};

/**
 * Serial terminal for the ESP32 (MicroPython REPL).
 * Shows the board's output, lets the user type commands, and has quick
 * controls for connect, stop (Ctrl+C), soft reset (Ctrl+D) and clear.
 */
const TerminalPanel = ({
    output,
    isConnected,
    status,
    onConnect,
    onSendCommand,
    onStop,
    onReset,
    onClear,
    compact,
    title,
    inputLocked
}) => {
    const [command, setCommand] = useState('');
    const [history, setHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const outputRef = useRef(null);
    const inputRef = useRef(null);

    // Keep the newest output in view
    useEffect(() => {
        const el = outputRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [output]);

    const send = () => {
        const text = command;
        if (!isConnected || inputLocked) return;
        onSendCommand(text);
        if (text.trim()) {
            setHistory(prev => [...prev.filter(h => h !== text), text].slice(-50));
        }
        setHistoryIndex(-1);
        setCommand('');
    };

    const handleKeyDown = e => {
        if (e.key === 'Enter') {
            e.preventDefault();
            send();
        } else if (e.key === 'ArrowUp' && history.length) {
            e.preventDefault();
            const i = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
            setHistoryIndex(i);
            setCommand(history[i]);
        } else if (e.key === 'ArrowDown' && historyIndex !== -1) {
            e.preventDefault();
            const i = historyIndex + 1;
            if (i >= history.length) {
                setHistoryIndex(-1);
                setCommand('');
            } else {
                setHistoryIndex(i);
                setCommand(history[i]);
            }
        } else if (e.key === 'c' && e.ctrlKey && !window.getSelection().toString()) {
            e.preventDefault();
            onStop();
        } else if (e.key === 'l' && e.ctrlKey) {
            e.preventDefault();
            onClear();
        }
    };

    const hasOutput = Boolean(output && output.length);

    return (
        <div className={`${styles.terminal} ${compact ? styles.compact : ''}`}>
            {/* ---------- Header ---------- */}
            <div className={styles.header}>
                <div className={styles.titleGroup}>
                    <span className={styles.title}>{title || 'Serial Terminal'}</span>
                    <span
                        className={`${styles.status} ${isConnected ? styles.statusOn : styles.statusOff}`}
                    >
                        <span className={styles.statusDot} />
                        {isConnected ? (status || 'Connected') : 'Not connected'}
                    </span>
                </div>

                <div className={styles.actions}>
                    <button
                        type="button"
                        className={`${styles.button} ${isConnected ? styles.buttonGhost : styles.buttonPrimary}`}
                        onClick={onConnect}
                    >
                        {isConnected ? 'Disconnect' : 'Connect'}
                    </button>
                    <button
                        type="button"
                        className={styles.button}
                        onClick={onStop}
                        disabled={!isConnected}
                        title="Stop the running program (Ctrl+C)"
                    >
                        {'■ Stop'}
                    </button>
                    <button
                        type="button"
                        className={styles.button}
                        onClick={onReset}
                        disabled={!isConnected}
                        title="Soft reset the board (Ctrl+D)"
                    >
                        {'↻ Reset'}
                    </button>
                    <button
                        type="button"
                        className={styles.button}
                        onClick={onClear}
                        disabled={!hasOutput}
                        title="Clear the terminal (Ctrl+L)"
                    >
                        {'Clear'}
                    </button>
                </div>
            </div>

            {/* ---------- Output ---------- */}
            <div
                className={styles.output}
                ref={outputRef}
                onClick={() => inputRef.current && inputRef.current.focus()}
            >
                {hasOutput ? (
                    <pre className={styles.outputText}>{colourOutput(output, styles)}</pre>
                ) : (
                    <div className={styles.empty}>
                        <div className={styles.emptyIcon} aria-hidden="true">{'>_'}</div>
                        <div className={styles.emptyTitle}>
                            {isConnected ? 'Waiting for output…' : 'No board connected'}
                        </div>
                        <div className={styles.emptyText}>
                            {isConnected ?
                                'Messages from your ESP32 will appear here. Type a Python command below to try it.' :
                                'Connect your ESP32 with a USB cable, then press Connect to see its messages here.'}
                        </div>
                    </div>
                )}
            </div>

            {/* ---------- Input ---------- */}
            <div className={`${styles.inputBar} ${isConnected ? '' : styles.inputDisabled}`}>
                <span className={styles.prompt} aria-hidden="true">{'>>>'}</span>
                <input
                    ref={inputRef}
                    className={styles.input}
                    type="text"
                    value={command}
                    disabled={!isConnected || inputLocked}
                    spellCheck={false}
                    autoComplete="off"
                    placeholder={isConnected ?
                        'Type a Python command, e.g. print("Hello")' :
                        'Connect a board to type commands'}
                    onChange={e => setCommand(e.target.value)}
                    onKeyDown={handleKeyDown}
                />
                <button
                    type="button"
                    className={`${styles.button} ${styles.buttonPrimary}`}
                    onClick={send}
                    disabled={!isConnected || inputLocked}
                >
                    {'Send'}
                </button>
            </div>

            {compact ? null : <div className={styles.hint}>
                {'Enter to send · ↑ ↓ for previous commands · Ctrl+C to stop · Ctrl+L to clear'}
            </div>}
        </div>
    );
};

TerminalPanel.propTypes = {
    isConnected: PropTypes.bool,
    onClear: PropTypes.func.isRequired,
    onConnect: PropTypes.func.isRequired,
    onReset: PropTypes.func.isRequired,
    onSendCommand: PropTypes.func.isRequired,
    onStop: PropTypes.func.isRequired,
    compact: PropTypes.bool,
    inputLocked: PropTypes.bool,
    title: PropTypes.string,
    output: PropTypes.string,
    status: PropTypes.string
};

export default TerminalPanel;

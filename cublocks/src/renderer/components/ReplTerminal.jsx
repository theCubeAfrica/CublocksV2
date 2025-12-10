import React, { useEffect, useRef, useState } from "react";
import { getLogger } from "../../common/logger";

const replLog = getLogger('renderer:replterminal');
import TerminalCommandHandler from "../utils/terminalCommands";
import config from "../../../config/default.js";

function getIPC() {
    if (typeof window !== "undefined") {
        if (window.api?.ipc) return window.api.ipc;
        try {
            const { ipcRenderer } = window.require?.("electron") || {};
            if (ipcRenderer) {
                return {
                    send: ipcRenderer.send.bind(ipcRenderer),
                    invoke: ipcRenderer.invoke.bind(ipcRenderer),
                    on: (ch, fn) => ipcRenderer.on(ch, fn),
                    off: (ch, fn) => ipcRenderer.removeListener(ch, fn),
                };
            }
        } catch {}
    }
    return null;
}

const ReplTerminal = React.forwardRef(({
    isConnected, // from parent
    defaultPortPath, // for serial_run
    defaultBaud = config.serial.baudRate,
    height = 420,
    visible = true,
}, ref) => {
    const terminalRef = useRef(null);
    const [output, setOutput] = useState("$ ");
    const [inputValue, setInputValue] = useState("");
    const [commandHistory, setCommandHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [cursorPosition, setCursorPosition] = useState(0);
    const [multiLineBuffer, setMultiLineBuffer] = useState([]);
    const [isMultiLine, setIsMultiLine] = useState(false);
    const ipc = getIPC();
    
    // Initialize command handler
    const commandHandlerRef = useRef(null);
    useEffect(() => {
        if (ipc && defaultPortPath) {
            commandHandlerRef.current = new TerminalCommandHandler(ipc, defaultPortPath);
        }
    }, [ipc, defaultPortPath]);

    // Keep latest isConnected value for status display
    const connectedRef = useRef(isConnected);
    useEffect(() => {
        connectedRef.current = isConnected;
    }, [isConnected]);

    // Syntax highlighting helper
    const highlightPython = (code) => {
        // Basic Python syntax highlighting
        const keywords = /\b(def|class|import|from|if|elif|else|for|while|return|yield|try|except|finally|with|as|pass|break|continue|and|or|not|in|is|None|True|False|lambda|async|await)\b/g;
        const strings = /(["'])(?:(?=(\\?))\2.)*?\1/g;
        const comments = /#.*/g;
        const numbers = /\b\d+\.?\d*\b/g;
        const builtins = /\b(print|len|range|list|dict|set|tuple|str|int|float|bool|type|open|input|enumerate|zip|map|filter|sorted|sum|min|max|abs|round|pow|help|dir)\b/g;
        
        return code
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(keywords, '<span style="color: #569CD6">$1</span>')
            .replace(strings, '<span style="color: #CE9178">$&</span>')
            .replace(comments, '<span style="color: #6A9955">$&</span>')
            .replace(numbers, '<span style="color: #B5CEA8">$&</span>')
            .replace(builtins, '<span style="color: #DCDCAA">$1</span>');
    };

    // Handle input changes (local echo)
    const handleInputChange = (e) => {
        const newValue = e.target.value;
        const promptChar = isMultiLine ? "... " : "$ ";
        const promptLen = isMultiLine ? 4 : 2;
        
        // Find where the current line starts
        const lines = newValue.split('\n');
        const lastLine = lines[lines.length - 1];
        
        // Prevent deleting the prompt
        if (!lastLine.startsWith(promptChar)) {
            // Restore the prompt if it was deleted
            lines[lines.length - 1] = promptChar + lastLine;
            const restoredValue = lines.join('\n');
            setOutput(restoredValue);
            
            // Move cursor after prompt
            setTimeout(() => {
                if (terminalRef.current) {
                    const newPos = restoredValue.length - lastLine.length;
                    terminalRef.current.setSelectionRange(newPos, newPos);
                }
            }, 0);
            return;
        }
        
        // Extract input after the prompt
        const currentInput = lastLine.slice(promptLen);
        setInputValue(currentInput);
        setOutput(newValue);
        
        // Update cursor position
        const textarea = terminalRef.current;
        if (textarea) {
            setCursorPosition(textarea.selectionStart);
        }
    };

    // Send command to serial_run or handle locally
    const sendCommand = async (command) => {
        if (!command.trim()) return; // Ignore empty command
        
        // Add to command history
        if (command.trim()) {
            setCommandHistory(prev => [...prev, command]);
        }
        setHistoryIndex(-1);
        
        replLog.info("Processing command:", { command, port: defaultPortPath });

        // Check if command should be handled locally
        if (commandHandlerRef.current && commandHandlerRef.current.isLocalCommand(command)) {
            try {
                const result = await commandHandlerRef.current.executeLocal(command);
                
                if (result.clear) {
                    // Clear screen command
                    setOutput("$ ");
                    setInputValue("");
                    return;
                }
                
                if (result.output) {
                    setOutput((prev) => prev + result.output + "$ ");
                }
            } catch (error) {
                setOutput((prev) => prev + `Error: ${error.message}\n$ `);
            }
            setInputValue("");
            setMultiLineBuffer([]);
            setIsMultiLine(false);
            return;
        }

        // Send to MicroPython board
        if (!ipc) {
            setOutput((prev) => prev + `[Error: No IPC available]\n$ `);
        } else {
            try {
                const result = await ipc.invoke(
                    "serial_run",
                    defaultPortPath,
                    command
                );
                replLog.info("serial_run result:", result);
                if (!result.success) {
                    setOutput(
                        (prev) =>
                            prev +
                            `Error: ${result.error}\n$ `
                    );
                }
            } catch (err) {
                replLog.error("serial_run failed:", err.message);
                setOutput(
                    (prev) =>
                        prev +
                        `Error: ${err.message}\n$ `
                );
            }
        }
        setInputValue("");
        setMultiLineBuffer([]);
        setIsMultiLine(false);
    };

    // Handle key events
    const handleKeyDown = async (e) => {
        // Prevent backspace/delete from deleting prompt
        if (e.key === "Backspace" || e.key === "Delete") {
            const textarea = terminalRef.current;
            if (textarea) {
                const cursorPos = textarea.selectionStart;
                const lines = output.split('\n');
                const lastLine = lines[lines.length - 1];
                const promptChar = isMultiLine ? "... " : "$ ";
                const promptLen = promptChar.length;
                const lineStart = output.length - lastLine.length;
                const promptEnd = lineStart + promptLen;
                
                // If cursor is at or before the prompt, prevent deletion
                if (e.key === "Backspace" && cursorPos <= promptEnd) {
                    e.preventDefault();
                    return;
                }
                
                // For Delete key, check if we're trying to delete the prompt
                if (e.key === "Delete" && cursorPos < promptEnd) {
                    e.preventDefault();
                    return;
                }
            }
        }
        
        // Prevent arrow left from moving before prompt
        if (e.key === "ArrowLeft") {
            const textarea = terminalRef.current;
            if (textarea) {
                const cursorPos = textarea.selectionStart;
                const lines = output.split('\n');
                const lastLine = lines[lines.length - 1];
                const promptChar = isMultiLine ? "... " : "$ ";
                const promptLen = promptChar.length;
                const lineStart = output.length - lastLine.length;
                const promptEnd = lineStart + promptLen;
                
                if (cursorPos <= promptEnd) {
                    e.preventDefault();
                    return;
                }
            }
        }
        
        // Ctrl+Shift+C - Copy selection
        if (e.ctrlKey && e.shiftKey && e.key === "C") {
            e.preventDefault();
            const textarea = terminalRef.current;
            if (textarea) {
                const selectedText = textarea.value.substring(
                    textarea.selectionStart,
                    textarea.selectionEnd
                );
                if (selectedText) {
                    navigator.clipboard.writeText(selectedText).then(() => {
                        replLog.info("Copied to clipboard:", selectedText);
                    }).catch(err => {
                        replLog.error("Failed to copy:", err);
                    });
                }
            }
            return;
        }
        
        // Tab - Command completion
        if (e.key === "Tab") {
            e.preventDefault();
            if (commandHandlerRef.current && inputValue.trim()) {
                const completions = commandHandlerRef.current.getCompletions(inputValue.trim());
                if (completions.length === 1) {
                    // Single match - auto-complete
                    const completed = completions[0];
                    setInputValue(completed);
                    const promptChar = isMultiLine ? "... " : "$ ";
                    setOutput(prev => {
                        const lines = prev.split('\n');
                        lines[lines.length - 1] = promptChar + completed;
                        return lines.join('\n');
                    });
                } else if (completions.length > 1) {
                    // Multiple matches - show options
                    setOutput(prev => prev + '\n' + completions.join('  ') + '\n$ ' + inputValue);
                }
            }
            return;
        }
        
        // Ctrl+Shift+V - Paste from clipboard
        if (e.ctrlKey && e.shiftKey && e.key === "V") {
            e.preventDefault();
            navigator.clipboard.readText().then(text => {
                if (text) {
                    const textarea = terminalRef.current;
                    if (textarea) {
                        const start = textarea.selectionStart;
                        const end = textarea.selectionEnd;
                        const currentOutput = output;
                        const newOutput = 
                            currentOutput.substring(0, start) +
                            text +
                            currentOutput.substring(end);
                        setOutput(newOutput);
                        
                        // Update input value
                        const lines = newOutput.split('\n');
                        const lastLine = lines[lines.length - 1];
                        const promptLength = (isMultiLine ? "... " : "$ ").length;
                        const newInput = lastLine.substring(promptLength);
                        setInputValue(newInput);
                        
                        // Set cursor position after pasted text
                        setTimeout(() => {
                            const newPos = start + text.length;
                            textarea.setSelectionRange(newPos, newPos);
                        }, 0);
                    }
                }
            }).catch(err => {
                replLog.error("Failed to paste:", err);
            });
            return;
        }
        
        // Command history navigation (Up/Down arrows)
        if (e.key === "ArrowUp") {
            e.preventDefault();
            if (commandHistory.length > 0) {
                const newIndex = historyIndex === -1 
                    ? commandHistory.length - 1 
                    : Math.max(0, historyIndex - 1);
                setHistoryIndex(newIndex);
                const command = commandHistory[newIndex];
                setInputValue(command);
                const promptChar = isMultiLine ? "... " : "$ ";
                setOutput(prev => {
                    const lines = prev.split('\n');
                    lines[lines.length - 1] = promptChar + command;
                    return lines.join('\n');
                });
            }
            return;
        }
        
        if (e.key === "ArrowDown") {
            e.preventDefault();
            if (historyIndex !== -1) {
                const newIndex = historyIndex + 1;
                if (newIndex >= commandHistory.length) {
                    setHistoryIndex(-1);
                    setInputValue("");
                    const promptChar = isMultiLine ? "... " : "$ ";
                    setOutput(prev => {
                        const lines = prev.split('\n');
                        lines[lines.length - 1] = promptChar;
                        return lines.join('\n');
                    });
                } else {
                    setHistoryIndex(newIndex);
                    const command = commandHistory[newIndex];
                    setInputValue(command);
                    const promptChar = isMultiLine ? "... " : "$ ";
                    setOutput(prev => {
                        const lines = prev.split('\n');
                        lines[lines.length - 1] = promptChar + command;
                        return lines.join('\n');
                    });
                }
            }
            return;
        }
        
        // Ctrl+L - Clear screen
        if (e.ctrlKey && e.key === "l") {
            e.preventDefault();
            setOutput("$ ");
            setInputValue("");
            setMultiLineBuffer([]);
            setIsMultiLine(false);
            return;
        }
        
        // Ctrl+A - Move to beginning of line
        if (e.ctrlKey && e.key === "a") {
            e.preventDefault();
            const textarea = terminalRef.current;
            if (textarea) {
                const lines = output.split('\n');
                const lastLine = lines[lines.length - 1];
                const promptLength = (isMultiLine ? "... " : "$ ").length;
                const newPos = output.length - lastLine.length + promptLength;
                textarea.setSelectionRange(newPos, newPos);
            }
            return;
        }
        
        // Ctrl+E - Move to end of line
        if (e.ctrlKey && e.key === "e") {
            e.preventDefault();
            const textarea = terminalRef.current;
            if (textarea) {
                textarea.setSelectionRange(output.length, output.length);
            }
            return;
        }
        
        // Ctrl+K - Kill to end of line
        if (e.ctrlKey && e.key === "k") {
            e.preventDefault();
            const textarea = terminalRef.current;
            if (textarea) {
                const pos = textarea.selectionStart;
                const lines = output.split('\n');
                const lastLine = lines[lines.length - 1];
                const promptLength = (isMultiLine ? "... " : "$ ").length;
                const lineStart = output.length - lastLine.length + promptLength;
                
                if (pos >= lineStart) {
                    const newOutput = output.substring(0, pos);
                    setOutput(newOutput);
                    setInputValue(newOutput.substring(lineStart));
                }
            }
            return;
        }
        
        // Ctrl+U - Kill to beginning of line
        if (e.ctrlKey && e.key === "u") {
            e.preventDefault();
            const promptChar = isMultiLine ? "... " : "$ ";
            setOutput(prev => {
                const lines = prev.split('\n');
                lines[lines.length - 1] = promptChar;
                return lines.join('\n');
            });
            setInputValue("");
            return;
        }
        
        if (e.key === "Enter") {
            e.preventDefault();
            const command = inputValue.trim();
            setOutput((prev) => prev + "\n");
            
            // Check for multi-line input (ends with : or \)
            if (command.endsWith(':') || command.endsWith('\\')) {
                setIsMultiLine(true);
                setMultiLineBuffer(prev => [...prev, inputValue]);
                setOutput(prev => prev + "... ");
                setInputValue("");
                return;
            }
            
            // If in multi-line mode and empty line, execute
            if (isMultiLine && !command) {
                const fullCommand = multiLineBuffer.join('\n');
                await sendCommand(fullCommand);
                setMultiLineBuffer([]);
                setIsMultiLine(false);
                return;
            }
            
            // If in multi-line mode, add to buffer
            if (isMultiLine) {
                setMultiLineBuffer(prev => [...prev, inputValue]);
                setOutput(prev => prev + "... ");
                setInputValue("");
                return;
            }
            
            // Execute single line command
            if (command) {
                await sendCommand(command);
            } else {
                setOutput((prev) => prev + "$ ");
            }
            setInputValue("");
        } else if (e.ctrlKey && e.key === "c") {
            e.preventDefault();
            // Cancel multi-line input or interrupt
            if (isMultiLine) {
                setIsMultiLine(false);
                setMultiLineBuffer([]);
                setOutput((prev) => prev + "\n[Cancelled]\n$ ");
                setInputValue("");
                return;
            }
            
            if (ipc) {
                ipc.invoke("serial_stop").then((result) => {
                    replLog.info("serial_stop result:", result);
                    if (result.success) {
                        setOutput((prev) => prev + "\n[Interrupted]\n$ ");
                    } else {
                        setOutput(
                            (prev) =>
                                prev +
                                `\n[Error: ${result.error}]\n$ `
                        );
                    }
                });
            } else {
                setOutput(
                    (prev) =>
                        prev + "\n[Error: No IPC available]\n$ "
                );
            }
            setInputValue("");
        } else if (e.ctrlKey && e.key === "d") {
            e.preventDefault();
            if (ipc) {
                ipc.invoke("serial_reset").then((result) => {
                    replLog.info("serial_reset result:", result);
                    if (result.success) {
                        setOutput((prev) => prev + "\n[Soft Reset]\n$ ");
                    } else {
                        setOutput(
                            (prev) =>
                                prev +
                                `\n[Error: ${result.error}]\n$ `
                        );
                    }
                });
            } else {
                setOutput(
                    (prev) =>
                        prev + "\n[Error: No IPC available]\n$ "
                );
            }
            setInputValue("");
        }
    };

    // Handle serial data from IPC
    useEffect(() => {
        if (!ipc) return;

        const onSerial = (_e, payload) => {
            let chunk = payload?.data ?? "";
            if (!chunk) return;
            
            const originalChunk = chunk;
            
            // Step 1: Normalize all line endings to \n
            chunk = chunk.replace(/\r\n/g, '\n');
            chunk = chunk.replace(/\r/g, '\n');
            
            // Step 2: Remove ENTIRE MicroPython banner - all variations and fragments
            chunk = chunk.replace(/MicroPython v[\d\.\-\w]+/gi, '');
            chunk = chunk.replace(/preview\.[\d\.\-\w]+/gi, '');
            chunk = chunk.replace(/g[\da-f]+\.dirty/gi, '');
            chunk = chunk.replace(/on \d{4}-\d{2}-\d{2}/gi, '');
            chunk = chunk.replace(/\d{4}-\d{2}-\d{2};?/g, '');
            chunk = chunk.replace(/\d+-\s*on/gi, ''); // Remove "0- on" fragments
            chunk = chunk.replace(/Generic ESP32 module/gi, '');
            chunk = chunk.replace(/with ESP32/gi, '');
            chunk = chunk.replace(/Type "help\(\)" for more information\./gi, '');
            chunk = chunk.replace(/Type "help\(\)" for m/gi, '');
            chunk = chunk.replace(/ore information\./gi, '');
            chunk = chunk.replace(/ore informat/gi, '');
            chunk = chunk.replace(/ion\./gi, '');
            
            // Step 3: Remove raw REPL control sequences
            chunk = chunk.replace(/raw REPL; CTRL-B to exit/gi, '');
            chunk = chunk.replace(/OK\n?/g, '');
            
            // Step 4: Remove all >>> and > prompts (including standalone > lines)
            chunk = chunk.replace(/^>>>[\s]*$/gm, '');
            chunk = chunk.replace(/^>>[\s]*$/gm, '');
            chunk = chunk.replace(/^>[\s]*$/gm, '');
            chunk = chunk.replace(/\n>>>[\s]*\n/g, '\n');
            chunk = chunk.replace(/\n>>[\s]*\n/g, '\n');
            chunk = chunk.replace(/\n>[\s]*\n/g, '\n');
            chunk = chunk.replace(/\n>[\s]*$/g, ''); // Remove trailing >
            chunk = chunk.replace(/^>[\s]*/gm, ''); // Remove leading > from any line
            
            // Step 5: Clean up artifacts and fragments
            chunk = chunk.replace(/^;[\s]*/gm, ''); // Remove standalone semicolons
            chunk = chunk.replace(/^\s*\n/gm, '\n'); // Remove lines with only whitespace
            
            // Step 6: Clean up excessive whitespace and newlines
            chunk = chunk.replace(/\n\n\n+/g, '\n');
            chunk = chunk.replace(/^\n+/, ''); // Remove leading newlines
            chunk = chunk.replace(/\n+$/, ''); // Remove trailing newlines
            chunk = chunk.trim();
            
            if (!chunk) return;
            
            // Skip if only whitespace, control characters, or single char punctuation
            if (/^[\s>;]+$/.test(chunk)) return;
            if (chunk.length <= 2 && !/[a-zA-Z0-9]/.test(chunk)) return;
            
            // Skip if it's just banner fragments or single words
            const bannerFragments = ['on', 'with', 'module', 'dirty', 'preview', 'ore', 'ion', '0-'];
            if (bannerFragments.some(frag => chunk.toLowerCase().trim() === frag)) return;
            
            replLog.info("Raw:", originalChunk);
            replLog.info("Filtered:", chunk);
            
            setOutput((prev) => {
                // Don't add duplicates
                if (prev.endsWith(chunk)) return prev;
                
                let newOutput = prev + chunk;
                
                // Add newline if chunk doesn't end with one
                if (!chunk.endsWith('\n')) {
                    newOutput += '\n';
                }
                
                // Always add prompt after complete output
                if (!newOutput.endsWith('$ ')) {
                    newOutput += '$ ';
                }
                
                return newOutput;
            });
            
            if (terminalRef.current) {
                terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
            }
        };
        ipc.on("serial_data", onSerial);

        return () => {
            ipc.off("serial_data", onSerial);
        };
    }, [ipc]);

    // Show connection status
    useEffect(() => {
        if (isConnected) {
            // Clear terminal and show connection message with welcome
            setOutput(
`Cublocks MicroPython Terminal v1.0
Connected to ${defaultPortPath || "device"}

Type 'help' for available commands.
$ `
            );
        } else {
            // Clear terminal on disconnect
            setOutput("Disconnected - Connect to a MicroPython board to start\n$ ");
        }
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [isConnected, defaultPortPath]);

    // Auto-scroll on output change
    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [output]);

    return (
        <div
            style={{
                flex: 1,
                display: visible ? "flex" : "none",
                flexDirection: "column",
                height,
                width: "100%",
                overflow: "hidden",
                backgroundColor: "#1E1E1E",
                borderBottomLeftRadius: "20px",
                borderBottomRightRadius: "20px",
            }}
        >
            {/* Terminal header with shortcuts info */}
            <div
                style={{
                    backgroundColor: "#2D2D30",
                    color: "#CCCCCC",
                    padding: "4px 10px",
                    fontSize: 11,
                    fontFamily: "monospace",
                    borderBottom: "1px solid #3E3E42",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                }}
            >
                <span>
                    MicroPython REPL
                    {isConnected && (
                        <span style={{ color: "#4EC9B0" }}>
                            {" "}● {defaultPortPath}
                        </span>
                    )}
                </span>
                <span style={{ opacity: 0.6 }}>
                    Tab: Complete | ↑↓: History | Ctrl+Shift+C/V: Copy/Paste | Ctrl+C: Interrupt | Ctrl+D: Reset | Ctrl+L: Clear | help: Commands
                </span>
            </div>
            
            <div
                style={{
                    flex: 1,
                    overflow: "hidden",
                    position: "relative",
                }}
                onClick={() => terminalRef.current?.focus()}
            >
                <textarea
                    ref={terminalRef}
                    value={output}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    spellCheck={false}
                    style={{
                        height: "100%",
                        width: "100%",
                        backgroundColor: "#012456",
                        color: "#F0F0F0",
                        fontFamily: "'Cascadia Code', 'Consolas', 'Monaco', monospace",
                        fontSize: 14,
                        lineHeight: "1.6",
                        overflowY: "auto",
                        overflowX: "auto",
                        whiteSpace: "pre",
                        padding: 10,
                        border: "none",
                        outline: "none",
                        resize: "none",
                        caretColor: "#FFFFFF",
                    }}
                    autoFocus
                />
            </div>
            
            {/* Status bar */}
            <div
                style={{
                    backgroundColor: "#1E3A5F",
                    color: "#CCCCCC",
                    padding: "2px 10px",
                    fontSize: 11,
                    fontFamily: "monospace",
                    display: "flex",
                    justifyContent: "space-between",
                    borderTop: "1px solid #2C5282",
                }}
            >
                <span>
                    {isMultiLine ? "Multi-line mode" : "Ready"}
                </span>
                <span>
                    History: {commandHistory.length}
                </span>
            </div>
        </div>
    );
});

ReplTerminal.displayName = 'ReplTerminal';

export default ReplTerminal;

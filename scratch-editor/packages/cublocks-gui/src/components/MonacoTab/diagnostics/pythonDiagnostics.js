export const runPythonDiagnostics = async (monaco, model) => {
    if (!monaco || !model) return [];

    const code = model.getValue();
    const lines = code.split("\n");
    const markers = [];

    if (!code.trim()) return [];

    const esp32Pins = [
        0, 2, 4, 5, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32,
        33, 34, 35, 36, 39,
    ];

    lines.forEach((line, index) => {
        const lineNumber = index + 1;
        const trimmed = line.trim();

        if (!trimmed) return;

        // Missing colon
        if (/^(if|elif|else|for|while|def|class|try|except)\b/.test(trimmed)) {
            if (!trimmed.endsWith(":")) {
                markers.push({
                    startLineNumber: lineNumber,
                    startColumn: 1,
                    endLineNumber: lineNumber,
                    endColumn: line.length + 1,
                    message: "Missing ':'",
                    severity: monaco.MarkerSeverity.Warning,
                });
            }
        }

        // Bracket mismatch
        const openParens = (line.match(/\(/g) || []).length;
        const closeParens = (line.match(/\)/g) || []).length;

        if (openParens > closeParens) {
            markers.push({
                startLineNumber: lineNumber,
                startColumn: Math.max(line.length, 1),
                endLineNumber: lineNumber,
                endColumn: Math.max(line.length + 1, 2),
                message: "Missing closing bracket ')'",
                severity: monaco.MarkerSeverity.Warning,
            });
        }

        if (closeParens > openParens) {
            markers.push({
                startLineNumber: lineNumber,
                startColumn: 1,
                endLineNumber: lineNumber,
                endColumn: line.length + 1,
                message: "Extra closing bracket ')'",
                severity: monaco.MarkerSeverity.Warning,
            });
        }

        // ESP32 GPIO validation
        const pinMatch = trimmed.match(/Pin\((\d+)/);

        if (pinMatch) {
            const pin = Number(pinMatch[1]);

            if (!esp32Pins.includes(pin)) {
                markers.push({
                    startLineNumber: lineNumber,
                    startColumn: 1,
                    endLineNumber: lineNumber,
                    endColumn: line.length + 1,
                    message: `GPIO ${pin} is not a recommended ESP32 pin`,
                    severity: monaco.MarkerSeverity.Warning,
                });
            }
        }

        // Indentation validation
        const leadingSpaces = line.length - line.trimStart().length;

        if (leadingSpaces > 0 && leadingSpaces % 4 !== 0) {
            markers.push({
                startLineNumber: lineNumber,
                startColumn: 1,
                endLineNumber: lineNumber,
                endColumn: line.length + 1,
                message: "Indentation should use multiples of 4 spaces",
                severity: monaco.MarkerSeverity.Info,
            });
        }
    });

    return markers;
};

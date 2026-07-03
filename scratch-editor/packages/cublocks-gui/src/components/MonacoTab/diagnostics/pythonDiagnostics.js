export const runPythonDiagnostics = async (monaco, model) => {
    if (!monaco || !model) return [];

    const code = model.getValue();
    const lines = code.split("\n");

    const markers = [];

    if (!code.trim()) {
        return [];
    }

    lines.forEach((line, index) => {
        const lineNumber = index + 1;
        const trimmed = line.trim();

        if (!trimmed) return;

        // Missing colon checks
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

        // Bracket balance
        const openParens = (line.match(/\(/g) || []).length;
        const closeParens = (line.match(/\)/g) || []).length;

        if (openParens > closeParens) {
            markers.push({
                startLineNumber: lineNumber,
                startColumn: line.length || 1,
                endLineNumber: lineNumber,
                endColumn: (line.length || 1) + 1,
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
    });

    return markers;
};

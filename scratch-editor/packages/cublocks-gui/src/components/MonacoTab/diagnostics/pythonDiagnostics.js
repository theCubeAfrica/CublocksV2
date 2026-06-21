import { getPyodide } from "../../../lib/runtime/pyodideLoader";

export const runPythonDiagnostics = async (monaco, model) => {
    if (!monaco || !model) return [];

    const markers = [];
    const code = model.getValue();

    if (!code.trim()) {
        return [];
    }

    try {
        const pyodide = await getPyodide();

        pyodide.runPython(`
compile(${JSON.stringify(code)}, "<exec>", "exec")
        `);
    } catch (error) {
        const errorMessage = String(error.message || error);

        let lineNumber = 1;

        const execLineMatch = errorMessage.match(/File "<exec>", line (\d+)/);

        if (execLineMatch) {
            lineNumber = Number(execLineMatch[1]);
        }

        const lines = errorMessage.split("\n").filter(Boolean);
        let cleanMessage = lines[lines.length - 1] || errorMessage;

        if (!cleanMessage.trim()) {
            cleanMessage = errorMessage;
        }

        markers.push({
            startLineNumber: lineNumber,
            startColumn: 1,
            endLineNumber: lineNumber,
            endColumn: 999,
            message: cleanMessage,
            severity: monaco.MarkerSeverity.Error,
        });
    }

    return markers;
};
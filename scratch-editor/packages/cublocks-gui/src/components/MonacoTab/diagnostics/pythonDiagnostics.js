import { getPyodide } from "./pyodideManager";

export const runPythonDiagnostics = async (monaco, model) => {
    if (!monaco || !model) return [];

    const code = model.getValue();

    try {
        const pyodide = await getPyodide();

        pyodide.globals.set("source_code", code);

        await pyodide.runPythonAsync(`
compile(source_code, "<string>", "exec")
        `);

        return [];
    } catch (error) {
        const errorMessage = String(error.message || error);

        let lineNumber = 1;

        const lineMatch = errorMessage.match(/line\s+(\d+)/i);

        if (lineMatch) {
            lineNumber = Number(lineMatch[1]);
        }

        const lines = code.split("\n");
        const lineText = lines[lineNumber - 1] || "";

        return [
            {
                startLineNumber: lineNumber,
                startColumn: 1,
                endLineNumber: lineNumber,
                endColumn: lineText.length + 1,
                message: errorMessage,
                severity: monaco.MarkerSeverity.Error,
            },
        ];
    }
};

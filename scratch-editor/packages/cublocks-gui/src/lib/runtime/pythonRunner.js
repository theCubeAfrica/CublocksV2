import { getPyodide } from "./pyodideLoader";

export const runPython = async (code) => {
    try {
        const output = [];

        const pyodide = await getPyodide();

        pyodide.setStdout({
            batched: (msg) => {
                output.push(msg);
            },
        });

        pyodide.setStderr({
            batched: (msg) => {
                output.push(`Error: ${msg}`);
            },
        });

        await pyodide.runPythonAsync(code);

        if (output.length === 0) {
            output.push("Program executed successfully.");
        }

        return {
            success: true,
            output,
        };
    } catch (error) {
        const errorMessage = String(error.message || error);

        let lineNumber = 1;

        // Match user code line only
        const execLineMatch = errorMessage.match(/File "<exec>", line (\d+)/);

        if (execLineMatch) {
            lineNumber = Number(execLineMatch[1]);
        }

        // Extract cleaner final error message
        const lines = errorMessage.split("\n").filter(Boolean);
        let cleanMessage = lines[lines.length - 1] || errorMessage;

        // Sometimes last line is empty / useless
        if (!cleanMessage.trim()) {
            cleanMessage = errorMessage;
        }

        return {
            success: false,
            output: [cleanMessage],
            diagnostics: [
                {
                    line: lineNumber,
                    column: 1,
                    message: cleanMessage,
                },
            ],
        };
    }
};

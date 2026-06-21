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
        return {
            success: false,
            output: [String(error)],
        };
    }
};
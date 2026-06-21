let pyodide = null;
let isLoading = false;

const loadPyodideRuntime = async () => {
    if (pyodide) return pyodide;
    if (isLoading) return;

    isLoading = true;

    console.log("Loading Pyodide in worker...");

    const { loadPyodide } = await import("/static/pyodide/pyodide.mjs");

    pyodide = await loadPyodide({
        indexURL: "/static/pyodide/",
    });

    console.log("Pyodide loaded in worker");

    isLoading = false;

    return pyodide;
};

self.onmessage = async (event) => {
    const { type, code } = event.data;

    if (type === "run") {
        try {
            const pyodide = await loadPyodideRuntime();
            const output = [];

            pyodide.setStdout({
                batched: (msg) => output.push(msg),
            });

            pyodide.setStderr({
                batched: (msg) => output.push(`Error: ${msg}`),
            });

            await pyodide.runPythonAsync(code);

            self.postMessage({
                success: true,
                output:
                    output.length > 0
                        ? output
                        : ["Program executed successfully."],
            });
        } catch (error) {
            self.postMessage({
                success: false,
                error: String(error.message || error),
            });
        }
    }
};

// Warm-load immediately
loadPyodideRuntime();

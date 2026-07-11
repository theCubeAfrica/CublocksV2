let pyodide = null;
let pyodidePromise = null;
let inputResolver = null;

const requestInput = (prompt = "Input:") => {
    return new Promise((resolve) => {
        inputResolver = resolve;

        self.postMessage({
            type: "input_request",
            prompt,
        });
    });
};

const loadPyodideRuntime = async () => {
    if (pyodide) return pyodide;

    if (!pyodidePromise) {
        console.log("Loading Pyodide in worker...");

        pyodidePromise = (async () => {
            const { loadPyodide } = await import("./static/pyodide/pyodide.mjs");

            pyodide = await loadPyodide({
                indexURL: "./static/pyodide/",
            });

            console.log("Pyodide loaded in worker");

            return pyodide;
        })();
    }

    return pyodidePromise;
};

self.onmessage = async (event) => {
    const { type, code, value } = event.data;

    if (type === "input_response") {
        if (inputResolver) {
            inputResolver(value);
            inputResolver = null;
        }
        return;
    }

    if (type === "run") {
        try {
            const pyodide = await loadPyodideRuntime();

            // Register JS function into Python globals
            pyodide.globals.set("request_input", requestInput);

            console.log(
                "request_input registered:",
                pyodide.globals.get("request_input"),
            );

            const output = [];

            pyodide.setStdout({
                batched: (msg) => output.push(msg),
            });

            pyodide.setStderr({
                batched: (msg) => output.push(`Error: ${msg}`),
            });

            // Run user code directly
            const result = await pyodide.runPythonAsync(code);
            console.log("PYTHON RESULT:", result);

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

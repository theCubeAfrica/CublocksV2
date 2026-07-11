console.log("Pyodide worker started");

let pyodide = null;
let pyodidePromise = null;

const loadPyodideRuntime = async () => {
  
    if (pyodide) return pyodide;

    if (!pyodidePromise) {
        pyodidePromise = (async () => {
              console.log("Loading Pyodide...");
            // const { loadPyodide } = await import("./static/pyodide/pyodide.mjs");
            const { loadPyodide } = await import("/static/pyodide/pyodide.mjs");

            pyodide = await loadPyodide({
                // indexURL: "./static/pyodide/",
                indexURL: "/static/pyodide/",
            });
console.log("Pyodide loaded");
            return pyodide;
        })();
    }

    return pyodidePromise;
};

self.onmessage = async (event) => {
    console.log("Worker received:", event.data);
    const { type, code } = event.data;

    if (type !== "execute") return;

    try {
         console.log("Executing code...");
        const pyodide = await loadPyodideRuntime();
        const output = [];

        pyodide.setStdout({
            batched: (msg) => output.push(msg),
        });

        pyodide.setStderr({
            batched: (msg) => output.push(`Error: ${msg}`),
        });

        const result = await pyodide.runPythonAsync(code);

        self.postMessage({
            success: true,
            stdout: output,
            result,
        });
    } catch (error) {
        self.postMessage({
            success: false,
            stderr: [String(error.message || error)],
        });
    }
};

loadPyodideRuntime();
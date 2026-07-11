let pyodide = null;
let loadingPromise = null;

export const getPyodide = async () => {
    if (pyodide) {
        return pyodide;
    }

    if (loadingPromise) {
        return loadingPromise;
    }

    loadingPromise = new Promise((resolve, reject) => {
        const existingScript = document.querySelector(
            'script[data-pyodide="true"]',
        );

        if (existingScript && window.loadPyodide) {
            initializePyodide(resolve, reject);
            return;
        }

        const script = document.createElement("script");
        script.src = "./static/pyodide/pyodide.js";
        script.async = true;
        script.setAttribute("data-pyodide", "true");

        script.onload = () => {
            initializePyodide(resolve, reject);
        };

        script.onerror = (err) => {
            reject(err);
        };

        document.body.appendChild(script);
    });

    return loadingPromise;
};

const initializePyodide = async (resolve, reject) => {
    try {
        console.log("Loading Pyodide runtime...");

        pyodide = await window.loadPyodide({
            indexURL: "./static/pyodide/",
        });

        console.log("Pyodide ready");

        resolve(pyodide);
    } catch (error) {
        script.onerror = () => {
            reject(new Error("Failed to load pyodide.js"));
        };
    }
};

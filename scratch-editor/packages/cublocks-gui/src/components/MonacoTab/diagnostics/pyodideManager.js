import { loadPyodide } from "pyodide";

let pyodide = null;

export const getPyodide = async () => {
    if (pyodide) return pyodide;

    console.log("Loading Pyodide...");

    pyodide = await loadPyodide();

    console.log("Pyodide Loaded");

    return pyodide;
};

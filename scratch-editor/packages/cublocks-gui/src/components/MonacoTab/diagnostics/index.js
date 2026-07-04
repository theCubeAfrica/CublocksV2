import { runCublocksDiagnostics } from "./cublocksDiagnostics";
import { runPythonDiagnostics } from "./pythonDiagnostics";

export const runDiagnostics = async (monaco, model, language) => {
    if (!monaco || !model) return [];
    console.log("language:", language);

    const markers = [];

    if (language === "python" || language === "micropython") {
        const cublocksMarkers = await runCublocksDiagnostics(monaco, model);
        markers.push(...cublocksMarkers);

        const pythonMarkers = await runPythonDiagnostics(monaco, model);
        markers.push(...pythonMarkers);
    }

    console.log("final markers:", markers);
    monaco.editor.setModelMarkers(model, "cublocks", markers);

    return markers;
};
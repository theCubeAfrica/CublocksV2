import { runCublocksDiagnostics } from "./cublocksDiagnostics";
import { runPythonDiagnostics } from "./pythonDiagnostics";

export const runDiagnostics = async (monaco, model, language) => {
    if (!monaco || !model) return [];

    const markers = [];

    if (language === "python" || language === "micropython") {
        const cublocksMarkers = await runCublocksDiagnostics(monaco, model);
        markers.push(...cublocksMarkers);

        const pythonMarkers = await runPythonDiagnostics(monaco, model);
        markers.push(...pythonMarkers);
    }

    monaco.editor.setModelMarkers(model, "cublocks", markers);

    return markers;
};
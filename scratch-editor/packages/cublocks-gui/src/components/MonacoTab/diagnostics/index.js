// import { runCublocksDiagnostics } from "./cublocksDiagnostics";
// import { runPythonDiagnostics } from "./pythonDiagnostics";

// export const runDiagnostics = async (monaco, model) => {
//     if (!monaco || !model) return [];

//     const markers = [];

//     const cublocksMarkers = await runCublocksDiagnostics(monaco, model);
//     const pythonMarkers = await runPythonDiagnostics(monaco, model);

//     markers.push(...cublocksMarkers);
//     markers.push(...pythonMarkers);

//     monaco.editor.setModelMarkers(model, "cublocks", markers);

//     return markers;
// };


import { runCublocksDiagnostics } from "./cublocksDiagnostics";
// import { runPythonDiagnostics } from "./pythonDiagnostics";

export const runDiagnostics = async (monaco, model) => {
    if (!monaco || !model) return [];

    const markers = [];

    const cublocksMarkers = await runCublocksDiagnostics(monaco, model);
    markers.push(...cublocksMarkers);

    // const pythonMarkers = await runPythonDiagnostics(monaco, model);
    // markers.push(...pythonMarkers);

    monaco.editor.setModelMarkers(model, "cublocks", markers);

    return markers;
};
export const runDiagnostics = (monaco, model) => {
    console.log("runDiagnostics called");
    const code = model.getValue();
    const lines = code.split("\n");

    const markers = [];

    lines.forEach((line, index) => {
        const lineNumber = index + 1;

        // Rule 1: Missing closing parenthesis
        const openParens = (line.match(/\(/g) || []).length;
        const closeParens = (line.match(/\)/g) || []).length;

        if (openParens > closeParens) {
            markers.push({
                startLineNumber: lineNumber,
                startColumn: line.length,
                endLineNumber: lineNumber,
                endColumn: line.length + 1,
                message: "Missing closing bracket ')'",
                severity: monaco.MarkerSeverity.Error,
            });
        }

        // Rule 2: servo_move(angle)
        const servoMatch = line.match(/servo_move\((\d+)\)/);

        if (servoMatch) {
            const angle = Number(servoMatch[1]);

            if (angle < 0 || angle > 180) {
                markers.push({
                    startLineNumber: lineNumber,
                    startColumn: 1,
                    endLineNumber: lineNumber,
                    endColumn: line.length + 1,
                    message: "Servo angle should be between 0 and 180",
                    severity: monaco.MarkerSeverity.Warning,
                });
            }
        }

        // Rule 3: sleep(-x)
        const sleepMatch = line.match(/sleep\((-?\d+)\)/);

        if (sleepMatch) {
            const duration = Number(sleepMatch[1]);

            if (duration < 0) {
                markers.push({
                    startLineNumber: lineNumber,
                    startColumn: 1,
                    endLineNumber: lineNumber,
                    endColumn: line.length + 1,
                    message: "sleep() should not be negative",
                    severity: monaco.MarkerSeverity.Warning,
                });
            }
        }
    });

    monaco.editor.setModelMarkers(model, "cublocks", markers);
    return markers;
};

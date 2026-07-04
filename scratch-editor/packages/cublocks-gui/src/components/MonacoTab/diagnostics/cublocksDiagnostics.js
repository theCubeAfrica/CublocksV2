export const runCublocksDiagnostics = async (monaco, model) => {
    const code = model.getValue();
    const hasMotorImport =
        code.includes("motor_module") ||
        code.includes("from motor_module import");
    const lines = code.split("\n");

    const markers = [];

    const knownApis = [
        "motor_forward",
        "motor_backward",
        "motor_stop",
        "servo_move",
        "led_on",
        "led_off",
        "buzzer_on",
        "buzzer_off",
    ];

    lines.forEach((line, index) => {
        const lineNumber = index + 1;
        const trimmedLine = line.trim();

        if (!trimmedLine) return;

        // Only inspect Cublocks hardware APIs
        const apiMatch = trimmedLine.match(/^([a-zA-Z_]\w*)\(/);

        if (!apiMatch) return;

        const functionName = apiMatch[1];

        const isCublocksApi =
            functionName.startsWith("motor_") ||
            functionName.startsWith("servo_") ||
            functionName.startsWith("led_") ||
            functionName.startsWith("buzzer_");

        if (!isCublocksApi) return;

        // Validate known API names
        if (!knownApis.includes(functionName)) {
            if (functionName.startsWith("motor_") && !hasMotorImport) {
                markers.push({
                    startLineNumber: lineNumber,
                    startColumn: 1,
                    endLineNumber: lineNumber,
                    endColumn: line.length + 1,
                    message: "motor_module may not be imported",
                    severity: monaco.MarkerSeverity.Info,
                });
            }
            markers.push({
                startLineNumber: lineNumber,
                startColumn: 1,
                endLineNumber: lineNumber,
                endColumn: line.length + 1,
                message: `Unknown Cublocks API: ${functionName}`,
                severity: monaco.MarkerSeverity.Warning,
            });

            return;
        }

        // Validate bracket balance ONLY for Cublocks APIs
        const openParens = (line.match(/\(/g) || []).length;
        const closeParens = (line.match(/\)/g) || []).length;

        if (openParens > closeParens) {
            markers.push({
                startLineNumber: lineNumber,
                startColumn: line.length || 1,
                endLineNumber: lineNumber,
                endColumn: (line.length || 1) + 1,
                message: "Missing closing bracket ')'",
                severity: monaco.MarkerSeverity.Warning,
            });
        }

        // Servo validation
        const servoMatch = trimmedLine.match(/servo_move\(([^)]+)\)/);

        if (servoMatch) {
            const angle = Number(servoMatch[1]);

            if (!Number.isNaN(angle) && (angle < 0 || angle > 180)) {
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

        // Sleep validation for hardware timing
        const sleepMatch = trimmedLine.match(/sleep\((-?\d+)\)/);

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

    return markers;
};

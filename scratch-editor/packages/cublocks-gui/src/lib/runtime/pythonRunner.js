import { createPythonWorker, stopPythonWorker } from "./workerManager";

export const runPython = (code, handlers = {}) => {
    const { onInputRequest } = handlers;

    return new Promise((resolve) => {
        const worker = createPythonWorker();

        worker.onmessage = (event) => {
            const result = event.data;
            if (result.type === "input_request") {
                onInputRequest?.(result.prompt);
                return;
            }

            if (result.success) {
                resolve({
                    success: true,
                    output: result.output,
                });
            } else {
                const errorMessage = String(result.error || "Execution failed");

                let lineNumber = 1;

                const execLineMatch = errorMessage.match(
                    /File "<exec>", line (\d+)/,
                );

                if (execLineMatch) {
                    lineNumber = Number(execLineMatch[1]);
                }

                const lines = errorMessage.split("\n").filter(Boolean);
                let cleanMessage = lines[lines.length - 1] || errorMessage;

                if (!cleanMessage.trim()) {
                    cleanMessage = errorMessage;
                }

                resolve({
                    success: false,
                    output: [cleanMessage],
                    diagnostics: [
                        {
                            line: lineNumber,
                            column: 1,
                            message: cleanMessage,
                        },
                    ],
                });
            }
        };

        worker.onerror = (error) => {
            resolve({
                success: false,
                output: [String(error.message || error)],
            });
        };

        worker.postMessage({
            type: "run",
            code,
        });
    });
};

export const stopPython = () => {
    stopPythonWorker();
};

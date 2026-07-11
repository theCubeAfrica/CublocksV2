let worker = null;

export const createPythonWorker = () => {
    if (!worker) {
        console.log("Creating Python worker...");

        worker = new Worker("./static/workers/pythonWorker.js", {
            type: "module",
        });
    }

    return worker;
};

export const stopPythonWorker = () => {
    if (worker) {
        console.log("Stopping Python worker...");
        worker.terminate();
        worker = null;
    }
};

export const getPythonWorker = () => worker;

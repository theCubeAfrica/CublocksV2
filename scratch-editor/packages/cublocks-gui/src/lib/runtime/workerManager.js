let worker = null;

export const createPythonWorker = () => {
    if (!worker) {
        worker = new Worker("/static/workers/pythonWorker.js", {
            type: "module",
        });
    }

    return worker;
};

export const stopPythonWorker = () => {
    if (worker) {
        worker.terminate();
        worker = null;
    }
};

export const getPythonWorker = () => worker;
import { IKernel } from "../../core/kernel/IKernel";
import { ExecutionResult } from "../../core/kernel/types";

export class PyodideKernel implements IKernel {
    id = "python";
    name = "Python";
    language = "python";

    private worker: Worker | null = null;
    private initialized = false;

    async initialize(): Promise<void> {
        if (this.initialized) return;

        this.worker = new Worker("/static/workers/pyodide.worker.js", {
            type: "module",
        });

        this.initialized = true;
    }

    async execute(code: string): Promise<ExecutionResult> {
        if (!this.worker) {
            throw new Error("Pyodide kernel not initialized");
        }

        return new Promise((resolve, reject) => {
            this.worker!.onmessage = (event) => {
                resolve(event.data);
            };

            this.worker!.onerror = (error) => {
                reject(error);
            };

            this.worker!.postMessage({
                type: "execute",
                code,
            });
        });
    }

    async dispose(): Promise<void> {
        this.worker?.terminate();
        this.worker = null;
        this.initialized = false;
    }
}

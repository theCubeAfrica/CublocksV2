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

        this.worker = new Worker(
            new URL("./pyodide.worker.ts", import.meta.url),
            { type: "module" },
        );

        this.initialized = true;
    }

    async execute(code: string): Promise<ExecutionResult> {
        return new Promise((resolve, reject) => {
            if (!this.worker) {
                reject(new Error("Worker not initialized"));
                return;
            }

            this.worker.onmessage = (event) => {
                resolve(event.data);
            };

            this.worker.postMessage({ type: "execute", code });
        });
    }

    async dispose(): Promise<void> {
        this.worker?.terminate();
    }
}

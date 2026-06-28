import { IKernel } from "./IKernel";
import { ExecutionResult } from "./types";

export class KernelManager {
    private kernels = new Map<string, IKernel>();
    private activeKernel: IKernel | null = null;

    register(kernel: IKernel) {
        this.kernels.set(kernel.id, kernel);
    }

    async switchKernel(kernelId: string) {
        const kernel = this.kernels.get(kernelId);

        if (!kernel) {
            throw new Error(`Kernel not found: ${kernelId}`);
        }

        await kernel.initialize();
        this.activeKernel = kernel;
    }

    async execute(code: string): Promise<ExecutionResult> {
        if (!this.activeKernel) {
            throw new Error("No active kernel selected");
        }

        return await this.activeKernel.execute(code);
    }

    getActiveKernel() {
        return this.activeKernel;
    }

    async dispose() {
        for (const kernel of this.kernels.values()) {
            await kernel.dispose();
        }
    }
}

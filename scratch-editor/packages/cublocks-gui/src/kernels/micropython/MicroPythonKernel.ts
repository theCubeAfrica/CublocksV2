import { IKernel } from "../../core/kernel/IKernel";
import { ExecutionResult } from "../../core/kernel/types";
import serialService from "../../services/serial";

export class MicroPythonKernel implements IKernel {
    id = "micropython";
    name = "MicroPython";
    language = "micropython";

    private initialized = false;

    async initialize(): Promise<void> {
        if (this.initialized) return;

        this.initialized = true;
    }

    async execute(code: string): Promise<ExecutionResult> {
        if (!serialService.isConnected()) {
            return {
                success: false,
                stderr: ["MicroPython device not connected"],
            };
        }

        try {
            const output: string[] = [];

            const listener = (text: string) => {
                output.push(text);
            };

            const unsubscribe = serialService.onOutput(listener);

            await serialService.executeInRawRepl(code);

            await this.sleep(800);
            unsubscribe();

            return {
                success: true,
                stdout: output,
            };
        } catch (error: any) {
            return {
                success: false,
                stderr: [String(error?.message || error)],
            };
        }
    }

    async interrupt(): Promise<void> {
        await serialService.stopExecution();
    }

    async restart(): Promise<void> {
        await serialService.softReset();
    }

    async dispose(): Promise<void> {
        this.initialized = false;
    }

    private sleep(ms: number) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}

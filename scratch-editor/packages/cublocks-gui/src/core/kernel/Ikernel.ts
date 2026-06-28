import { ExecutionResult } from "./types";

export interface IKernel {
    id: string;
    name: string;
    language: string;

    initialize(): Promise<void>;

    execute(code: string): Promise<ExecutionResult>;

    interrupt?(): Promise<void>;
    restart?(): Promise<void>;

    dispose(): Promise<void>;
}

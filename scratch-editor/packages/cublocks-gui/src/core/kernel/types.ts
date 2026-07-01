export interface Diagnostic {
    message: string;
    severity: "error" | "warning" | "info";
    line?: number;
    column?: number;
}

export interface ExecutionResult {
    success: boolean;
    stdout?: string[];
    stderr?: string[];
    result?: any;
    diagnostics?: Diagnostic[];
}
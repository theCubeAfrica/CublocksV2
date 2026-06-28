export interface Diagnostic {
    message: string;
    severity: "error" | "warning" | "info";
    line?: number;
    column?: number;
}

export interface ExecutionResult {
    stdout?: string[];
    stderr?: string[];
    result?: any;
    diagnostics?: Diagnostic[];
}

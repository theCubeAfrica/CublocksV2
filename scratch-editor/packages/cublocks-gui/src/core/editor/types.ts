export interface CublocksFile {
    id: string;
    name: string;
    content: string;

    source: "generated" | "workspace" | "device";

    language: string;
    kernel: string;

    dirty: boolean;
    handle?: any;
}
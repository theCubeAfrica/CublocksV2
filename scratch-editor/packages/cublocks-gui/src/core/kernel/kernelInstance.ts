import { KernelManager } from "./KernelManager";
import { PyodideKernel } from "../../kernels/pyodide/PyodideKernel";

const kernelManager = new KernelManager();

kernelManager.register(new PyodideKernel());

export default kernelManager;
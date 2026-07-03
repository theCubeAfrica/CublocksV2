import { KernelManager } from "./KernelManager";
import { PyodideKernel } from "../../kernels/pyodide/PyodideKernel";
import { MicroPythonKernel } from "../../kernels/micropython/MicroPythonKernel";

const kernelManager = new KernelManager();

kernelManager.register(new PyodideKernel());
kernelManager.register(new MicroPythonKernel());

export default kernelManager;

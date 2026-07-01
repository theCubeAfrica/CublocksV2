import { KernelManager } from "../core/kernel/KernelManager";
import { PyodideKernel } from "./pyodide/PyodideKernel";

const kernelManager = new KernelManager();

kernelManager.register(new PyodideKernel());

export async function testKernel() {
    await kernelManager.switchKernel("python");

    const result = await kernelManager.execute(`
print("Hello Cublocks")
x = 5
print(x * 2)
`);

    console.log(result);
}

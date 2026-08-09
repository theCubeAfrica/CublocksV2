import type { RuntimeKernel } from "../kernel/RuntimeKernel";
import type { RuntimeState } from "../lifecycle/RuntimeState";
/**
 * Public entry point for the Cublocks Platform Runtime.
 *
 * PlatformRuntime intentionally hides the internal RuntimeKernel.
 */
export class PlatformRuntime {
  private readonly kernel: RuntimeKernel;

  public constructor(kernel: RuntimeKernel) {
    this.kernel = kernel;
  }

  /**
   * Current lifecycle state of the runtime.
   */
  public get state(): RuntimeState {
    return this.kernel.state;
  }

  /**
   * Initializes the Cublocks runtime.
   */
  public async initialize(): Promise<void> {
    await this.kernel.initialize();
  }

  /**
   * Shuts down the Cublocks runtime.
   */
  public async shutdown(): Promise<void> {
    await this.kernel.shutdown();
  }
}

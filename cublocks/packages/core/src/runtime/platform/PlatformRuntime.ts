import { ConfigurationService } from "../configuration/ConfigurationService";
import type { RuntimeConfiguration } from "../configuration/RuntimeConfiguration";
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

  public get state(): RuntimeState {
    return this.kernel.state;
  }

  public get configuration(): RuntimeConfiguration {
    return this.kernel.services.get(ConfigurationService);
  }

  public async initialize(): Promise<void> {
    await this.kernel.initialize();
  }

  public async shutdown(): Promise<void> {
    await this.kernel.shutdown();
  }
}

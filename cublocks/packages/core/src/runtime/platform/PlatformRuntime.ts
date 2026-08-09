import type { CublocksConfiguration } from "../configuration/CublocksConfiguration";
import { CublocksConfigurationService } from "../configuration/CublocksConfigurationService";
import type { RuntimeConfiguration } from "../configuration/RuntimeConfiguration";
import type { RuntimeKernel } from "../kernel/RuntimeKernel";
import type { RuntimeState } from "../lifecycle/RuntimeState";

export class PlatformRuntime {
  private readonly kernel: RuntimeKernel;

  public constructor(kernel: RuntimeKernel) {
    this.kernel = kernel;
  }

  public get state(): RuntimeState {
    return this.kernel.state;
  }

  public get configuration(): RuntimeConfiguration<CublocksConfiguration> {
    return this.kernel.services.get(CublocksConfigurationService);
  }

  public async initialize(): Promise<void> {
    await this.kernel.initialize();
  }

  public async shutdown(): Promise<void> {
    await this.kernel.shutdown();
  }
}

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

  /**
   * Unique identifier for this runtime instance.
   */
  public get id(): string {
    return this.kernel.context.id;
  }

  /**
   * Time at which this runtime instance was created.
   */
  public get createdAt(): Date {
    return this.kernel.context.createdAt;
  }

  /**
   * Current lifecycle state of the runtime.
   */
  public get state(): RuntimeState {
    return this.kernel.state;
  }

  /**
   * Runtime configuration.
   */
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

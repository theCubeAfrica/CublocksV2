import type { CublocksConfiguration } from "../configuration/CublocksConfiguration";
import { CublocksConfigurationService } from "../configuration/CublocksConfigurationService";
import type { RuntimeConfiguration } from "../configuration/RuntimeConfiguration";
import type { RuntimeKernel } from "../kernel/RuntimeKernel";
import type { RuntimeState } from "../lifecycle/RuntimeState";
import { WorkspaceService } from "../workspace/WorkspaceService";

export class PlatformRuntime {
  private readonly kernel: RuntimeKernel;

  public constructor(kernel: RuntimeKernel) {
    this.kernel = kernel;
  }

  public get id(): string {
    return this.kernel.context.id;
  }

  public get createdAt(): Date {
    return this.kernel.context.createdAt;
  }

  public get state(): RuntimeState {
    return this.kernel.state;
  }

  public get configuration(): RuntimeConfiguration<CublocksConfiguration> {
    return this.kernel.services.get(CublocksConfigurationService);
  }

  public get workspace(): WorkspaceService {
    return this.kernel.services.get(WorkspaceService);
  }

  public async initialize(): Promise<void> {
    await this.kernel.initialize();
  }

  public async shutdown(): Promise<void> {
    await this.kernel.shutdown();
  }
}

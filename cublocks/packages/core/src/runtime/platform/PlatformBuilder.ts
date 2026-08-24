import type { CublocksConfiguration } from "../configuration/CublocksConfiguration";
import { CublocksConfigurationService } from "../configuration/CublocksConfigurationService";
import { DEFAULT_CONFIGURATION } from "../configuration/defaultConfiguration";
import { MemoryConfigurationStore } from "../configuration/MemoryConfigurationStore";
import { RuntimeContext } from "../context/RuntimeContext";
import { RuntimeKernel } from "../kernel/RuntimeKernel";
import { ServiceRegistry } from "../services/ServiceRegistry";
import { MemoryWorkspaceStore } from "../workspace/MemoryWorkspaceStore";
import { WorkspaceService } from "../workspace/WorkspaceService";
import { PlatformRuntime } from "./PlatformRuntime";

export function createPlatformRuntime(): PlatformRuntime {
  const context = new RuntimeContext();
  const services = new ServiceRegistry();

  const configurationStore = new MemoryConfigurationStore<CublocksConfiguration>();

  services.register(
    CublocksConfigurationService,
    new CublocksConfigurationService(DEFAULT_CONFIGURATION, configurationStore),
  );

  const workspaceStore = new MemoryWorkspaceStore();

  services.register(WorkspaceService, new WorkspaceService(workspaceStore));

  const kernel = new RuntimeKernel(context, services);

  return new PlatformRuntime(kernel);
}

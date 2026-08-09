import { CublocksConfigurationService } from "../configuration/CublocksConfigurationService";
import { DEFAULT_CONFIGURATION } from "../configuration/defaultConfiguration";
import { RuntimeContext } from "../context/RuntimeContext";
import { RuntimeKernel } from "../kernel/RuntimeKernel";
import { ServiceRegistry } from "../services/ServiceRegistry";
import { PlatformRuntime } from "./PlatformRuntime";

export function createPlatformRuntime(): PlatformRuntime {
  const context = new RuntimeContext();
  const services = new ServiceRegistry();

  services.register(
    CublocksConfigurationService,
    new CublocksConfigurationService(DEFAULT_CONFIGURATION),
  );

  const kernel = new RuntimeKernel(context, services);

  return new PlatformRuntime(kernel);
}

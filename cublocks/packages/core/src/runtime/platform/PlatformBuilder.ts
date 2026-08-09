import { ConfigurationService } from "../configuration/ConfigurationService";
import { RuntimeContext } from "../context/RuntimeContext";
import { RuntimeKernel } from "../kernel/RuntimeKernel";
import { ServiceRegistry } from "../services/ServiceRegistry";
import { PlatformRuntime } from "./PlatformRuntime";

export function createPlatformRuntime(): PlatformRuntime {
  const context = new RuntimeContext();
  const services = new ServiceRegistry();

  services.register(ConfigurationService, new ConfigurationService());

  const kernel = new RuntimeKernel(context, services);

  return new PlatformRuntime(kernel);
}

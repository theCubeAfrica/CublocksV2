import { describe, expect, it } from "vitest";

import { RuntimeState } from "../../../src/runtime/lifecycle/RuntimeState";
import { ServiceRegistry } from "../../../src/runtime/services/ServiceRegistry";

class ConfigurationService {
  public readonly name = "configuration";
}

class WorkspaceService {
  public readonly name = "workspace";
}

describe("ServiceRegistry", () => {
  it("registers and retrieves a service", () => {
    const registry = new ServiceRegistry();
    const configuration = new ConfigurationService();

    registry.register(ConfigurationService, configuration);

    expect(registry.get(ConfigurationService)).toBe(configuration);
  });

  it("supports multiple service types", () => {
    const registry = new ServiceRegistry();

    const configuration = new ConfigurationService();
    const workspace = new WorkspaceService();

    registry.register(ConfigurationService, configuration);
    registry.register(WorkspaceService, workspace);

    expect(registry.get(ConfigurationService)).toBe(configuration);
    expect(registry.get(WorkspaceService)).toBe(workspace);
  });

  it("reports whether a service is registered", () => {
    const registry = new ServiceRegistry();

    expect(registry.has(ConfigurationService)).toBe(false);

    registry.register(ConfigurationService, new ConfigurationService());

    expect(registry.has(ConfigurationService)).toBe(true);
  });

  it("rejects duplicate registration", () => {
    const registry = new ServiceRegistry();

    registry.register(ConfigurationService, new ConfigurationService());

    expect(() => registry.register(ConfigurationService, new ConfigurationService())).toThrow(
      "Service is already registered.",
    );
  });

  it("rejects lookup of an unregistered service", () => {
    const registry = new ServiceRegistry();

    expect(() => registry.get(ConfigurationService)).toThrow("Service is not registered.");
  });

  it("allows registration before locking", () => {
    const registry = new ServiceRegistry();

    registry.register(ConfigurationService, new ConfigurationService());

    expect(registry.has(ConfigurationService)).toBe(true);
    expect(registry.isLocked).toBe(false);
  });

  it("locks the registry", () => {
    const registry = new ServiceRegistry();

    registry.lock();

    expect(registry.isLocked).toBe(true);
  });

  it("rejects registration after locking", () => {
    const registry = new ServiceRegistry();

    registry.lock();

    expect(() => registry.register(ConfigurationService, new ConfigurationService())).toThrow(
      "Service registry is locked.",
    );
  });
});

import { describe, expect, it } from "vitest";

import { ServiceLifecycleManager } from "../../../src/runtime/services/ServiceLifecycleManager";
import { ServiceRegistry } from "../../../src/runtime/services/ServiceRegistry";

class ConfigurationService {
  public readonly events: string[] = [];

  public async initialize(): Promise<void> {
    this.events.push("initialize");
  }

  public async shutdown(): Promise<void> {
    this.events.push("shutdown");
  }
}

class WorkspaceService {
  public readonly events: string[] = [];

  public async initialize(): Promise<void> {
    this.events.push("initialize");
  }

  public async shutdown(): Promise<void> {
    this.events.push("shutdown");
  }
}

class ExecutionService {
  public readonly events: string[] = [];

  public async initialize(): Promise<void> {
    this.events.push("initialize");
  }

  public async shutdown(): Promise<void> {
    this.events.push("shutdown");
  }
}

describe("ServiceLifecycleManager", () => {
  it("initializes services according to dependencies", async () => {
    const registry = new ServiceRegistry();

    const configuration = new ConfigurationService();
    const workspace = new WorkspaceService();
    const execution = new ExecutionService();

    registry.register(ConfigurationService, configuration);

    registry.register(WorkspaceService, workspace, [ConfigurationService]);

    registry.register(ExecutionService, execution, [WorkspaceService]);

    const lifecycle = new ServiceLifecycleManager(registry);

    await lifecycle.initialize();

    expect(configuration.events).toEqual(["initialize"]);
    expect(workspace.events).toEqual(["initialize"]);
    expect(execution.events).toEqual(["initialize"]);
  });

  it("shuts down services in reverse dependency order", async () => {
    const registry = new ServiceRegistry();

    const configuration = new ConfigurationService();
    const workspace = new WorkspaceService();
    const execution = new ExecutionService();

    registry.register(ConfigurationService, configuration);

    registry.register(WorkspaceService, workspace, [ConfigurationService]);

    registry.register(ExecutionService, execution, [WorkspaceService]);

    const lifecycle = new ServiceLifecycleManager(registry);

    await lifecycle.initialize();
    await lifecycle.shutdown();

    expect(execution.events).toEqual(["initialize", "shutdown"]);

    expect(workspace.events).toEqual(["initialize", "shutdown"]);

    expect(configuration.events).toEqual(["initialize", "shutdown"]);
  });

  it("locks the registry when initialization begins", async () => {
    const registry = new ServiceRegistry();

    registry.register(ConfigurationService, new ConfigurationService());

    const lifecycle = new ServiceLifecycleManager(registry);

    await lifecycle.initialize();

    expect(registry.isLocked).toBe(true);
  });

  it("rejects an unregistered dependency", async () => {
    const registry = new ServiceRegistry();

    registry.register(WorkspaceService, new WorkspaceService(), [ConfigurationService]);

    const lifecycle = new ServiceLifecycleManager(registry);

    await expect(lifecycle.initialize()).rejects.toThrow("Service dependency is not registered.");
  });

  it("rejects circular dependencies", async () => {
    const registry = new ServiceRegistry();

    registry.register(ConfigurationService, new ConfigurationService(), [WorkspaceService]);

    registry.register(WorkspaceService, new WorkspaceService(), [ConfigurationService]);

    const lifecycle = new ServiceLifecycleManager(registry);

    await expect(lifecycle.initialize()).rejects.toThrow("Circular service dependency detected.");
  });

  it("rolls back successfully initialized services when a later service fails", async () => {
    class FailingService {
      public readonly events: string[] = [];

      public async initialize(): Promise<void> {
        this.events.push("initialize");
        throw new Error("Initialization failed.");
      }
    }

    const registry = new ServiceRegistry();

    const configuration = new ConfigurationService();
    const failing = new FailingService();

    registry.register(ConfigurationService, configuration);

    registry.register(FailingService, failing, [ConfigurationService]);

    const lifecycle = new ServiceLifecycleManager(registry);

    await expect(lifecycle.initialize()).rejects.toThrow("Initialization failed.");

    expect(configuration.events).toEqual(["initialize", "shutdown"]);

    expect(failing.events).toEqual(["initialize"]);
  });
});

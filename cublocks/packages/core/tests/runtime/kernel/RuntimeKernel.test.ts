import { describe, expect, it } from "vitest";

import { RuntimeKernel } from "../../../src/runtime/kernel/RuntimeKernel";
import { RuntimeState } from "../../../src/runtime/lifecycle/RuntimeState";

class TestService {
  public initialized = false;
  public shutdownCalled = false;

  public async initialize(): Promise<void> {
    this.initialized = true;
  }

  public async shutdown(): Promise<void> {
    this.shutdownCalled = true;
  }
}

describe("RuntimeKernel", () => {
  it("starts in the Created state", () => {
    const kernel = new RuntimeKernel();

    expect(kernel.state).toBe(RuntimeState.Created);
  });

  it("initializes the runtime", async () => {
    const kernel = new RuntimeKernel();

    await kernel.initialize();

    expect(kernel.state).toBe(RuntimeState.Running);
  });

  it("shuts down the runtime", async () => {
    const kernel = new RuntimeKernel();

    await kernel.initialize();
    await kernel.shutdown();

    expect(kernel.state).toBe(RuntimeState.Disposed);
  });

  it("exposes the runtime context", () => {
    const kernel = new RuntimeKernel();

    expect(kernel.context).toBeDefined();
    expect(kernel.context.state).toBe(RuntimeState.Created);
  });

  it("rejects invalid lifecycle transitions", async () => {
    const kernel = new RuntimeKernel();

    await expect(kernel.shutdown()).rejects.toThrow("Invalid runtime state transition");
  });

  it("cannot initialize after being disposed", async () => {
    const kernel = new RuntimeKernel();

    await kernel.initialize();
    await kernel.shutdown();

    await expect(kernel.initialize()).rejects.toThrow("Invalid runtime state transition");
  });

  it("rejects initialization when already running", async () => {
    const kernel = new RuntimeKernel();

    await kernel.initialize();

    await expect(kernel.initialize()).rejects.toThrow("Invalid runtime state transition");
  });

  it("rejects shutdown before initialization", async () => {
    const kernel = new RuntimeKernel();

    await expect(kernel.shutdown()).rejects.toThrow("Invalid runtime state transition");
  });

  it("rejects shutdown after disposal", async () => {
    const kernel = new RuntimeKernel();

    await kernel.initialize();
    await kernel.shutdown();

    await expect(kernel.shutdown()).rejects.toThrow("Invalid runtime state transition");
  });
  it("initializes registered services", async () => {
    const kernel = new RuntimeKernel();
    const service = new TestService();

    kernel.services.register(TestService, service);

    await kernel.initialize();

    expect(service.initialized).toBe(true);
    expect(kernel.state).toBe(RuntimeState.Running);
  });
  it("shuts down registered services", async () => {
    const kernel = new RuntimeKernel();
    const service = new TestService();

    kernel.services.register(TestService, service);

    await kernel.initialize();
    await kernel.shutdown();

    expect(service.shutdownCalled).toBe(true);
    expect(kernel.state).toBe(RuntimeState.Disposed);
  });
  it("enters the Failed state when service initialization fails", async () => {
    class FailingService {
      public async initialize(): Promise<void> {
        throw new Error("Service initialization failed.");
      }
    }

    const kernel = new RuntimeKernel();

    kernel.services.register(FailingService, new FailingService());

    await expect(kernel.initialize()).rejects.toThrow("Service initialization failed.");

    expect(kernel.state).toBe(RuntimeState.Failed);
  });

  it("rolls back initialized services when a later service fails", async () => {
    class WorkingService {
      public shutdownCalled = false;

      public async initialize(): Promise<void> {}

      public async shutdown(): Promise<void> {
        this.shutdownCalled = true;
      }
    }

    class FailingService {
      public async initialize(): Promise<void> {
        throw new Error("Service initialization failed.");
      }
    }

    const kernel = new RuntimeKernel();

    const working = new WorkingService();

    kernel.services.register(WorkingService, working);

    kernel.services.register(FailingService, new FailingService(), [WorkingService]);

    await expect(kernel.initialize()).rejects.toThrow("Service initialization failed.");

    expect(working.shutdownCalled).toBe(true);
    expect(kernel.state).toBe(RuntimeState.Failed);
  });
  it("can dispose a failed runtime", async () => {
    class FailingService {
      public async initialize(): Promise<void> {
        throw new Error("Service initialization failed.");
      }
    }

    const kernel = new RuntimeKernel();

    kernel.services.register(FailingService, new FailingService());

    await expect(kernel.initialize()).rejects.toThrow("Service initialization failed.");

    expect(kernel.state).toBe(RuntimeState.Failed);

    await kernel.shutdown();

    expect(kernel.state).toBe(RuntimeState.Disposed);
  });
});

import { describe, expect, it } from "vitest";

import { RuntimeKernel } from "../../../src/runtime/kernel/RuntimeKernel";
import { RuntimeState } from "../../../src/runtime/lifecycle/RuntimeState";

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
});

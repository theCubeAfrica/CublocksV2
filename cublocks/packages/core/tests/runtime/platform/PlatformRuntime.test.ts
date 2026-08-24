import { describe, expect, it } from "vitest";

import { RuntimeKernel } from "../../../src/runtime/kernel/RuntimeKernel";
import { RuntimeState } from "../../../src/runtime/lifecycle/RuntimeState";
import { PlatformRuntime } from "../../../src/runtime/platform/PlatformRuntime";

describe("PlatformRuntime", () => {
  it("starts in the Created state", () => {
    const runtime = new PlatformRuntime(new RuntimeKernel());

    expect(runtime.state).toBe(RuntimeState.Created);
  });

  it("exposes the runtime identifier", () => {
    const runtime = new PlatformRuntime(new RuntimeKernel());

    expect(runtime.id).toEqual(expect.any(String));
    expect(runtime.id.length).toBeGreaterThan(0);
  });

  it("exposes the runtime creation time", () => {
    const before = new Date();
    const runtime = new PlatformRuntime(new RuntimeKernel());
    const after = new Date();

    expect(runtime.createdAt.getTime()).toBeGreaterThanOrEqual(before.getTime());
    expect(runtime.createdAt.getTime()).toBeLessThanOrEqual(after.getTime());
  });

  it("creates runtimes with unique identifiers", () => {
    const first = new PlatformRuntime(new RuntimeKernel());
    const second = new PlatformRuntime(new RuntimeKernel());

    expect(first.id).not.toBe(second.id);
  });

  it("initializes the runtime", async () => {
    const runtime = new PlatformRuntime(new RuntimeKernel());

    await runtime.initialize();

    expect(runtime.state).toBe(RuntimeState.Running);
  });

  it("shuts down the runtime", async () => {
    const runtime = new PlatformRuntime(new RuntimeKernel());

    await runtime.initialize();
    await runtime.shutdown();

    expect(runtime.state).toBe(RuntimeState.Disposed);
  });

  it("rejects repeated initialization", async () => {
    const runtime = new PlatformRuntime(new RuntimeKernel());

    await runtime.initialize();

    await expect(runtime.initialize()).rejects.toThrow("Invalid runtime state transition");
  });

  it("rejects shutdown before initialization", async () => {
    const runtime = new PlatformRuntime(new RuntimeKernel());

    await expect(runtime.shutdown()).rejects.toThrow("Invalid runtime state transition");

    expect(runtime.state).toBe(RuntimeState.Created);
  });

  it("rejects repeated shutdown", async () => {
    const runtime = new PlatformRuntime(new RuntimeKernel());

    await runtime.initialize();
    await runtime.shutdown();

    await expect(runtime.shutdown()).rejects.toThrow("Invalid runtime state transition");

    expect(runtime.state).toBe(RuntimeState.Disposed);
  });
});

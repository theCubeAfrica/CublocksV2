import { describe, expect, it } from "vitest";

import { RuntimeState } from "../../../src/runtime/lifecycle/RuntimeState";
import { PlatformRuntime } from "../../../src/runtime/platform/PlatformRuntime";

describe("PlatformRuntime", () => {
  it("starts in the Created state", () => {
    const runtime = new PlatformRuntime();

    expect(runtime.state).toBe(RuntimeState.Created);
  });

  it("initializes the runtime", async () => {
    const runtime = new PlatformRuntime();

    await runtime.initialize();

    expect(runtime.state).toBe(RuntimeState.Running);
  });

  it("shuts down the runtime", async () => {
    const runtime = new PlatformRuntime();

    await runtime.initialize();
    await runtime.shutdown();

    expect(runtime.state).toBe(RuntimeState.Disposed);
  });
});

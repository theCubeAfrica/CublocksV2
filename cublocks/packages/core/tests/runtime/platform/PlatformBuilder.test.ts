import { describe, expect, it } from "vitest";

import { RuntimeState } from "../../../src/runtime/lifecycle/RuntimeState";
import { createPlatformRuntime } from "../../../src/runtime/platform/PlatformBuilder";
import { PlatformRuntime } from "../../../src/runtime/platform/PlatformRuntime";

describe("createPlatformRuntime", () => {
  it("creates a PlatformRuntime", () => {
    const runtime = createPlatformRuntime();

    expect(runtime).toBeInstanceOf(PlatformRuntime);
  });

  it("creates independent runtime instances", () => {
    const first = createPlatformRuntime();
    const second = createPlatformRuntime();

    expect(first).not.toBe(second);
  });

  it("creates a runtime in the Created state", () => {
    const runtime = createPlatformRuntime();

    expect(runtime.state).toBe(RuntimeState.Created);
  });
});

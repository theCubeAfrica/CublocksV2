import { describe, expect, it } from "vitest";

import { createPlatformRuntime, PlatformRuntime, RuntimeState } from "../src";

describe("public API", () => {
  it("exports the platform runtime", () => {
    const runtime = createPlatformRuntime();

    expect(runtime).toBeInstanceOf(PlatformRuntime);
  });

  it("exports the runtime state", () => {
    expect(RuntimeState.Created).toBe("created");
  });
});

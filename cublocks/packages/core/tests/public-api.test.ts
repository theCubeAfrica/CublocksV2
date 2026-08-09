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

  it("exposes runtime configuration", () => {
    const runtime = createPlatformRuntime();

    expect(runtime.configuration).toBeDefined();
  });

  it("allows configuration through the public runtime API", () => {
    const runtime = createPlatformRuntime();

    runtime.configuration.set("theme", "dark");

    expect(runtime.configuration.get<string>("theme")).toBe("dark");
    expect(runtime.configuration.has("theme")).toBe(true);
  });

  it("starts with the configuration defaults", () => {
    const runtime = createPlatformRuntime();

    expect(runtime.configuration.has("theme")).toBe(false);
    expect(runtime.configuration.get("theme")).toBeUndefined();
  });
});

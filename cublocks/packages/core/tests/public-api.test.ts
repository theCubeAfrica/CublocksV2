import { describe, expect, it } from "vitest";

import type { CublocksConfiguration, RuntimeConfiguration } from "../src";
import { createPlatformRuntime, PlatformRuntime, RuntimeState, WorkspaceState } from "../src";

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

  it("exposes the typed configuration contract", () => {
    const runtime = createPlatformRuntime();

    const configuration: RuntimeConfiguration<CublocksConfiguration> = runtime.configuration;

    expect(configuration).toBe(runtime.configuration);
  });

  it("provides typed default configuration", () => {
    const runtime = createPlatformRuntime();

    expect(runtime.configuration.get("theme")).toBe("light");
    expect(runtime.configuration.get("language")).toBe("en");
    expect(runtime.configuration.get("autosave")).toBe(true);
  });

  it("allows configuration through the public runtime API", () => {
    const runtime = createPlatformRuntime();

    runtime.configuration.set("theme", "dark");

    expect(runtime.configuration.get("theme")).toBe("dark");
    expect(runtime.configuration.has("theme")).toBe(true);
  });

  it("starts with the configuration defaults", () => {
    const runtime = createPlatformRuntime();

    expect(runtime.configuration.has("theme")).toBe(true);
    expect(runtime.configuration.get("theme")).toBe("light");
  });

  it("allows observing configuration changes", () => {
    const runtime = createPlatformRuntime();

    let theme = runtime.configuration.get("theme");

    const unsubscribe = runtime.configuration.subscribe("theme", (value) => {
      theme = value;
    });

    runtime.configuration.set("theme", "dark");

    expect(theme).toBe("dark");

    unsubscribe();
  });
  it("exposes workspace management through the public runtime API", () => {
    const runtime = createPlatformRuntime();

    const workspace = runtime.workspace.create("Cublocks");

    expect(workspace.state).toBe(WorkspaceState.Created);

    runtime.workspace.open(workspace.id);

    expect(runtime.workspace.current).toBe(workspace);
    expect(workspace.state).toBe(WorkspaceState.Open);

    runtime.workspace.close();

    expect(runtime.workspace.current).toBeUndefined();
    expect(workspace.state).toBe(WorkspaceState.Closed);
  });
});

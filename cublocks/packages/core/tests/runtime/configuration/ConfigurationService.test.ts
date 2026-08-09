import { describe, expect, it } from "vitest";

import { ConfigurationService } from "../../../src/runtime/configuration/ConfigurationService";
import type { CublocksConfiguration } from "../../../src/runtime/configuration/CublocksConfiguration";
import { CublocksConfigurationService } from "../../../src/runtime/configuration/CublocksConfigurationService";
import { DEFAULT_CONFIGURATION } from "../../../src/runtime/configuration/defaultConfiguration";
import { MemoryConfigurationStore } from "../../../src/runtime/configuration/MemoryConfigurationStore";

describe("ConfigurationService", () => {
  it("starts with empty configuration by default", () => {
    const configuration = new ConfigurationService<CublocksConfiguration>();

    expect(configuration.has("theme")).toBe(false);
    expect(configuration.get("theme")).toBeUndefined();
  });

  it("loads default configuration", () => {
    const configuration = new ConfigurationService<CublocksConfiguration>(DEFAULT_CONFIGURATION);

    expect(configuration.get("theme")).toBe("light");
    expect(configuration.get("language")).toBe("en");
    expect(configuration.get("autosave")).toBe(true);
  });

  it("checks whether a configuration key exists", () => {
    const configuration = new ConfigurationService<CublocksConfiguration>(DEFAULT_CONFIGURATION);

    expect(configuration.has("theme")).toBe(true);
    expect(configuration.has("language")).toBe(true);
  });

  it("sets a configuration value", () => {
    const configuration = new ConfigurationService<CublocksConfiguration>();

    configuration.set("theme", "dark");

    expect(configuration.get("theme")).toBe("dark");
  });

  it("updates an existing configuration value", () => {
    const configuration = new ConfigurationService<CublocksConfiguration>(DEFAULT_CONFIGURATION);

    configuration.set("theme", "dark");

    expect(configuration.get("theme")).toBe("dark");
  });

  it("sets different supported configuration types", () => {
    const configuration = new ConfigurationService<CublocksConfiguration>();

    configuration.set("theme", "dark");
    configuration.set("language", "sw");
    configuration.set("autosave", false);

    expect(configuration.get("theme")).toBe("dark");
    expect(configuration.get("language")).toBe("sw");
    expect(configuration.get("autosave")).toBe(false);
  });

  it("implements the runtime configuration contract", () => {
    const configuration: import("../../../src/runtime/configuration/RuntimeConfiguration").RuntimeConfiguration<CublocksConfiguration> =
      new ConfigurationService<CublocksConfiguration>();

    configuration.set("theme", "dark");

    expect(configuration.get("theme")).toBe("dark");
  });
  it("provides the Cublocks configuration through the concrete service", () => {
    const configuration = new CublocksConfigurationService(DEFAULT_CONFIGURATION);

    expect(configuration.get("theme")).toBe("light");
    expect(configuration.get("language")).toBe("en");
    expect(configuration.get("autosave")).toBe(true);
  });

  it("supports lifecycle initialization and shutdown", async () => {
    const configuration = new ConfigurationService<CublocksConfiguration>();

    await expect(configuration.initialize()).resolves.toBeUndefined();
    await expect(configuration.shutdown()).resolves.toBeUndefined();
  });
  it("notifies subscribers when a value changes", () => {
    const configuration = new ConfigurationService<CublocksConfiguration>(DEFAULT_CONFIGURATION);

    const changes: Array<{
      value: "light" | "dark";
      previous: "light" | "dark" | undefined;
    }> = [];

    configuration.subscribe("theme", (value, previous) => {
      changes.push({
        value,
        previous,
      });
    });

    configuration.set("theme", "dark");

    expect(changes).toEqual([
      {
        value: "dark",
        previous: "light",
      },
    ]);
  });
  it("does not notify when the value does not change", () => {
    const configuration = new ConfigurationService<CublocksConfiguration>(DEFAULT_CONFIGURATION);

    let calls = 0;

    configuration.subscribe("theme", () => {
      calls += 1;
    });

    configuration.set("theme", "light");

    expect(calls).toBe(0);
  });
  it("allows subscribers to unsubscribe", () => {
    const configuration = new ConfigurationService<CublocksConfiguration>(DEFAULT_CONFIGURATION);

    let calls = 0;

    const unsubscribe = configuration.subscribe("theme", () => {
      calls += 1;
    });

    configuration.set("theme", "dark");

    unsubscribe();

    configuration.set("theme", "light");

    expect(calls).toBe(1);
  });
  it("resets a configuration value to its default", () => {
    const configuration = new ConfigurationService<CublocksConfiguration>(DEFAULT_CONFIGURATION);

    configuration.set("theme", "dark");

    configuration.reset("theme");

    expect(configuration.get("theme")).toBe("light");
  });
  it("notifies subscribers when a value is reset", () => {
    const configuration = new ConfigurationService<CublocksConfiguration>(DEFAULT_CONFIGURATION);

    const changes: Array<{
      value: "light" | "dark";
      previous: "light" | "dark" | undefined;
    }> = [];

    configuration.subscribe("theme", (value, previous) => {
      changes.push({
        value,
        previous,
      });
    });

    configuration.set("theme", "dark");
    configuration.reset("theme");

    expect(changes).toEqual([
      {
        value: "dark",
        previous: "light",
      },
      {
        value: "light",
        previous: "dark",
      },
    ]);
  });
  it("loads persisted configuration during initialization", async () => {
    const store = new MemoryConfigurationStore<CublocksConfiguration>({
      theme: "dark",
      language: "sw",
    });

    const configuration = new ConfigurationService<CublocksConfiguration>(
      DEFAULT_CONFIGURATION,
      store,
    );

    await configuration.initialize();

    expect(configuration.get("theme")).toBe("dark");
    expect(configuration.get("language")).toBe("sw");
    expect(configuration.get("autosave")).toBe(true);
  });
  it("saves configuration during shutdown", async () => {
    const store = new MemoryConfigurationStore<CublocksConfiguration>();

    const configuration = new ConfigurationService<CublocksConfiguration>(
      DEFAULT_CONFIGURATION,
      store,
    );

    configuration.set("theme", "dark");
    configuration.set("language", "sw");

    await configuration.shutdown();

    await expect(store.load()).resolves.toEqual({
      theme: "dark",
      language: "sw",
      autosave: true,
    });
  });
  it("saves configuration during shutdown", async () => {
    const store = new MemoryConfigurationStore<CublocksConfiguration>();

    const configuration = new ConfigurationService<CublocksConfiguration>(
      DEFAULT_CONFIGURATION,
      store,
    );

    configuration.set("theme", "dark");
    configuration.set("language", "sw");

    await configuration.shutdown();

    await expect(store.load()).resolves.toEqual({
      theme: "dark",
      language: "sw",
      autosave: true,
    });
  });
});

import { describe, expect, it } from "vitest";

import { ConfigurationService } from "../../../src/runtime/configuration/ConfigurationService";

describe("ConfigurationService", () => {
  it("starts with empty configuration by default", () => {
    const configuration = new ConfigurationService();

    expect(configuration.has("theme")).toBe(false);
    expect(configuration.get("theme")).toBeUndefined();
  });

  it("loads default configuration", () => {
    const configuration = new ConfigurationService({
      theme: "dark",
      fontSize: 14,
    });

    expect(configuration.get<string>("theme")).toBe("dark");
    expect(configuration.get<number>("fontSize")).toBe(14);
  });

  it("checks whether a configuration key exists", () => {
    const configuration = new ConfigurationService({
      theme: "dark",
    });

    expect(configuration.has("theme")).toBe(true);
    expect(configuration.has("language")).toBe(false);
  });

  it("sets a new configuration value", () => {
    const configuration = new ConfigurationService();

    configuration.set("theme", "dark");

    expect(configuration.get<string>("theme")).toBe("dark");
  });

  it("updates an existing configuration value", () => {
    const configuration = new ConfigurationService({
      theme: "dark",
    });

    configuration.set("theme", "light");

    expect(configuration.get<string>("theme")).toBe("light");
  });

  it("supports primitive configuration values", () => {
    const configuration = new ConfigurationService();

    configuration.set("name", "Cublocks");
    configuration.set("version", 1);
    configuration.set("enabled", true);
    configuration.set("value", null);

    expect(configuration.get<string>("name")).toBe("Cublocks");
    expect(configuration.get<number>("version")).toBe(1);
    expect(configuration.get<boolean>("enabled")).toBe(true);
    expect(configuration.get("value")).toBeNull();
  });
});

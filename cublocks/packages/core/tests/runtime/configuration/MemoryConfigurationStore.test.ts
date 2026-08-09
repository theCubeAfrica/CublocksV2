import { describe, expect, it } from "vitest";

import type { CublocksConfiguration } from "../../../src/runtime/configuration/CublocksConfiguration";
import { MemoryConfigurationStore } from "../../../src/runtime/configuration/MemoryConfigurationStore";

describe("MemoryConfigurationStore", () => {
  it("starts empty", async () => {
    const store = new MemoryConfigurationStore<CublocksConfiguration>();

    await expect(store.load()).resolves.toEqual({});
  });

  it("loads initial configuration", async () => {
    const store = new MemoryConfigurationStore<CublocksConfiguration>({
      theme: "dark",
    });

    await expect(store.load()).resolves.toEqual({
      theme: "dark",
    });
  });

  it("saves configuration", async () => {
    const store = new MemoryConfigurationStore<CublocksConfiguration>();

    await store.save({
      theme: "dark",
      language: "sw",
      autosave: false,
    });

    await expect(store.load()).resolves.toEqual({
      theme: "dark",
      language: "sw",
      autosave: false,
    });
  });

  it("returns copies instead of internal state", async () => {
    const store = new MemoryConfigurationStore<CublocksConfiguration>({
      theme: "dark",
    });

    const configuration = await store.load();

    configuration.theme = "light";

    await expect(store.load()).resolves.toEqual({
      theme: "dark",
    });
  });
});

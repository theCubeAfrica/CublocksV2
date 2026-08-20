import { describe, expect, it } from "vitest";

import type { CublocksConfiguration } from "../../../src/runtime/configuration/CublocksConfiguration";
import { MemoryConfigurationStore } from "../../../src/runtime/configuration/MemoryConfigurationStore";

describe("MemoryConfigurationStore", () => {
  it("returns undefined when no configuration has been saved", async () => {
    const store = new MemoryConfigurationStore<CublocksConfiguration>();

    expect(await store.load()).toBeUndefined();
  });

  it("loads the initial configuration", async () => {
    const initial: Partial<CublocksConfiguration> = {
      theme: "dark",
    };

    const store = new MemoryConfigurationStore(initial);

    expect(await store.load()).toEqual(initial);
  });

  it("saves and loads configuration", async () => {
    const store = new MemoryConfigurationStore<CublocksConfiguration>();

    const configuration: CublocksConfiguration = {
      theme: "dark",
      language: "en",
      autosave: true,
    };

    await store.save(configuration);

    expect(await store.load()).toEqual(configuration);
  });

  it("returns a copy rather than the internal object", async () => {
    const store = new MemoryConfigurationStore<CublocksConfiguration>();

    const configuration: CublocksConfiguration = {
      theme: "dark",
      language: "en",
      autosave: true,
    };

    await store.save(configuration);

    const loaded = await store.load();

    expect(loaded).toEqual(configuration);
    expect(loaded).not.toBe(configuration);
  });
});

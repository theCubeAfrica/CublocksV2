import { describe, expect, it } from "vitest";

import { ConfigurationService } from "../../../src/runtime/configuration/ConfigurationService";
import type { ConfigurationStore } from "../../../src/runtime/configuration/ConfigurationStore";
import type { CublocksConfiguration } from "../../../src/runtime/configuration/CublocksConfiguration";
import { CublocksConfigurationService } from "../../../src/runtime/configuration/CublocksConfigurationService";
import { DEFAULT_CONFIGURATION } from "../../../src/runtime/configuration/defaultConfiguration";

describe("ConfigurationService", () => {
  it("starts clean", () => {
    const service = new ConfigurationService(DEFAULT_CONFIGURATION);

    expect(service.isDirty).toBe(false);
  });

  it("becomes dirty when a value changes", () => {
    const service = new ConfigurationService(DEFAULT_CONFIGURATION);

    service.set("theme", "dark");

    expect(service.isDirty).toBe(true);
  });

  it("does not become dirty when setting the same value", () => {
    const service = new ConfigurationService(DEFAULT_CONFIGURATION);

    service.set("theme", DEFAULT_CONFIGURATION.theme);

    expect(service.isDirty).toBe(false);
  });

  it("becomes dirty when a value is reset", () => {
    const service = new ConfigurationService(DEFAULT_CONFIGURATION);

    service.reset("theme");

    expect(service.isDirty).toBe(true);
  });

  it("remains clean when load finds no persisted configuration", async () => {
    const store: ConfigurationStore<CublocksConfiguration> = {
      load: async () => undefined,
      save: async () => undefined,
    };

    const service = new ConfigurationService(DEFAULT_CONFIGURATION, store);

    await service.load();

    expect(service.isDirty).toBe(false);
  });

  it("remains clean after loading persisted configuration", async () => {
    const store: ConfigurationStore<CublocksConfiguration> = {
      load: async () => ({
        theme: "dark",
      }),
      save: async () => undefined,
    };

    const service = new ConfigurationService(DEFAULT_CONFIGURATION, store);

    await service.load();

    expect(service.get("theme")).toBe("dark");
    expect(service.isDirty).toBe(false);
  });

  it("saves dirty configuration and becomes clean", async () => {
    let saved: CublocksConfiguration | undefined;

    const store: ConfigurationStore<CublocksConfiguration> = {
      load: async () => undefined,
      save: async (configuration) => {
        saved = configuration;
      },
    };

    const service = new ConfigurationService(DEFAULT_CONFIGURATION, store);

    service.set("theme", "dark");

    expect(service.isDirty).toBe(true);

    await service.save();

    expect(saved?.theme).toBe("dark");
    expect(service.isDirty).toBe(false);
  });

  it("does not save when configuration is clean", async () => {
    let saveCount = 0;

    const store: ConfigurationStore<CublocksConfiguration> = {
      load: async () => undefined,
      save: async () => {
        saveCount += 1;
      },
    };

    const service = new ConfigurationService(DEFAULT_CONFIGURATION, store);

    await service.save();

    expect(saveCount).toBe(0);
  });

  it("does not require a store to mutate configuration", () => {
    const service = new ConfigurationService(DEFAULT_CONFIGURATION);

    service.set("theme", "dark");

    expect(service.get("theme")).toBe("dark");
    expect(service.isDirty).toBe(true);
  });

  it("can save repeatedly after subsequent changes", async () => {
    let saveCount = 0;

    const store: ConfigurationStore<CublocksConfiguration> = {
      load: async () => undefined,
      save: async () => {
        saveCount += 1;
      },
    };

    const service = new ConfigurationService(DEFAULT_CONFIGURATION, store);

    service.set("theme", "dark");
    await service.save();

    service.set("theme", "light");
    await service.save();

    expect(saveCount).toBe(2);
    expect(service.isDirty).toBe(false);
  });
});

describe("CublocksConfigurationService", () => {
  it("uses the Cublocks configuration schema", () => {
    const service = new CublocksConfigurationService(DEFAULT_CONFIGURATION);

    service.set("theme", "dark");

    expect(service.get("theme")).toBe("dark");
  });
});

import type { ConfigurationStore } from "./ConfigurationStore";

export class MemoryConfigurationStore<TSchema> implements ConfigurationStore<TSchema> {
  private configuration: Partial<TSchema>;

  public constructor(initialConfiguration: Partial<TSchema> = {}) {
    this.configuration = { ...initialConfiguration };
  }

  public async load(): Promise<Partial<TSchema>> {
    return { ...this.configuration };
  }

  public async save(configuration: Partial<TSchema>): Promise<void> {
    this.configuration = { ...configuration };
  }
}

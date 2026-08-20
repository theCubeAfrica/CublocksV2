import type { ConfigurationStore } from "./ConfigurationStore";

export class MemoryConfigurationStore<TSchema> implements ConfigurationStore<TSchema> {
  private configuration: Partial<TSchema> | undefined;

  public constructor(initial?: Partial<TSchema>) {
    this.configuration = initial ? { ...initial } : undefined;
  }

  public async load(): Promise<Partial<TSchema> | undefined> {
    if (!this.configuration) {
      return undefined;
    }

    return {
      ...this.configuration,
    };
  }

  public async save(configuration: TSchema): Promise<void> {
    this.configuration = {
      ...configuration,
    };
  }
}

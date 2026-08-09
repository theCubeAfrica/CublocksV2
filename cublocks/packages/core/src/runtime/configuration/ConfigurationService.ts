import type { RuntimeConfiguration } from "./RuntimeConfiguration";

export class ConfigurationService<TSchema> implements RuntimeConfiguration<TSchema> {
  private configuration: Partial<TSchema>;

  public constructor(defaults: Partial<TSchema> = {}) {
    this.configuration = { ...defaults };
  }

  public get<TKey extends keyof TSchema>(key: TKey): TSchema[TKey] | undefined {
    return this.configuration[key];
  }

  public has<TKey extends keyof TSchema>(key: TKey): boolean {
    return Object.hasOwn(this.configuration, key);
  }

  public set<TKey extends keyof TSchema>(key: TKey, value: TSchema[TKey]): void {
    this.configuration = {
      ...this.configuration,
      [key]: value,
    };
  }

  public async initialize(): Promise<void> {}

  public async shutdown(): Promise<void> {}
}

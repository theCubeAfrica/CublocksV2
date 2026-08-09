export type ConfigurationValue = string | number | boolean | null;

export type Configuration = Readonly<Record<string, ConfigurationValue>>;

import type { RuntimeConfiguration } from "./RuntimeConfiguration";

export class ConfigurationService implements RuntimeConfiguration {
  private configuration: Configuration;

  public constructor(defaults: Configuration = {}) {
    this.configuration = { ...defaults };
  }

  public get<T extends ConfigurationValue>(key: string): T | undefined {
    return this.configuration[key] as T | undefined;
  }

  public has(key: string): boolean {
    return Object.hasOwn(this.configuration, key);
  }

  public set(key: string, value: ConfigurationValue): void {
    this.configuration = {
      ...this.configuration,
      [key]: value,
    };
  }
}

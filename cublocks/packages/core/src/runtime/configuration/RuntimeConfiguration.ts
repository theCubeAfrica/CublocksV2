import type { ConfigurationValue } from "./ConfigurationService";

export interface RuntimeConfiguration {
  get<T extends ConfigurationValue>(key: string): T | undefined;

  has(key: string): boolean;

  set(key: string, value: ConfigurationValue): void;
}

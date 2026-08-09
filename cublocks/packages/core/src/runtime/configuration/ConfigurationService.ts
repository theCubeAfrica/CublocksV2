import type { ConfigurationStore } from "./ConfigurationStore";
import type { ConfigurationChangeHandler, RuntimeConfiguration } from "./RuntimeConfiguration";

export class ConfigurationService<TSchema> implements RuntimeConfiguration<TSchema> {
  private configuration: Partial<TSchema>;

  private readonly defaults: Partial<TSchema>;

  private readonly store: ConfigurationStore<TSchema> | undefined;

  private readonly listeners = new Map<
    keyof TSchema,
    Set<ConfigurationChangeHandler<TSchema, never>>
  >();

  public constructor(defaults: Partial<TSchema> = {}, store?: ConfigurationStore<TSchema>) {
    this.defaults = { ...defaults };
    this.configuration = { ...defaults };
    this.store = store;
  }

  public get<TKey extends keyof TSchema>(key: TKey): TSchema[TKey] | undefined {
    return this.configuration[key];
  }

  public has<TKey extends keyof TSchema>(key: TKey): boolean {
    return Object.hasOwn(this.configuration, key);
  }

  public set<TKey extends keyof TSchema>(key: TKey, value: TSchema[TKey]): void {
    const previousValue = this.configuration[key];

    if (Object.is(previousValue, value)) {
      return;
    }

    this.configuration = {
      ...this.configuration,
      [key]: value,
    };

    this.emitChange(key, value, previousValue);
  }

  public reset<TKey extends keyof TSchema>(key: TKey): void {
    const previousValue = this.configuration[key];

    if (Object.hasOwn(this.defaults, key)) {
      const defaultValue = this.defaults[key];

      if (Object.is(previousValue, defaultValue)) {
        return;
      }

      this.configuration = {
        ...this.configuration,
        [key]: defaultValue,
      };

      this.emitChange(key, defaultValue as TSchema[TKey], previousValue);

      return;
    }

    if (!Object.hasOwn(this.configuration, key)) {
      return;
    }

    const nextConfiguration = {
      ...this.configuration,
    };

    delete nextConfiguration[key];

    this.configuration = nextConfiguration;

    this.emitChange(key, undefined as TSchema[TKey], previousValue);
  }

  public subscribe<TKey extends keyof TSchema>(
    key: TKey,
    handler: ConfigurationChangeHandler<TSchema, TKey>,
  ): () => void {
    let listeners = this.listeners.get(key);

    if (!listeners) {
      listeners = new Set();

      this.listeners.set(key, listeners as Set<ConfigurationChangeHandler<TSchema, never>>);
    }

    listeners.add(handler as ConfigurationChangeHandler<TSchema, never>);

    return () => {
      listeners?.delete(handler as ConfigurationChangeHandler<TSchema, never>);

      if (listeners?.size === 0) {
        this.listeners.delete(key);
      }
    };
  }

  public async initialize(): Promise<void> {
    if (!this.store) {
      return;
    }

    const persistedConfiguration = await this.store.load();

    this.configuration = {
      ...this.defaults,
      ...persistedConfiguration,
    };
  }

  public async shutdown(): Promise<void> {
    if (!this.store) {
      return;
    }

    await this.store.save(this.configuration);
  }

  private emitChange<TKey extends keyof TSchema>(
    key: TKey,
    value: TSchema[TKey],
    previousValue: TSchema[TKey] | undefined,
  ): void {
    const listeners = this.listeners.get(key);

    if (!listeners) {
      return;
    }

    for (const listener of listeners) {
      (listener as ConfigurationChangeHandler<TSchema, TKey>)(value, previousValue);
    }
  }
}

import type { ConfigurationStore } from "./ConfigurationStore";
import type { RuntimeConfiguration } from "./RuntimeConfiguration";

type ConfigurationListener<T> = (value: T | undefined) => void;

export class ConfigurationService<TSchema extends object> implements RuntimeConfiguration<TSchema> {
  private configuration: TSchema;

  private readonly store: ConfigurationStore<TSchema> | undefined;

  private readonly listeners = new Map<keyof TSchema, Set<ConfigurationListener<unknown>>>();

  private _isDirty = false;

  public constructor(defaults: TSchema, store?: ConfigurationStore<TSchema>) {
    this.configuration = { ...defaults };
    this.store = store;
  }

  public get isDirty(): boolean {
    return this._isDirty;
  }

  public get<TKey extends keyof TSchema>(key: TKey): TSchema[TKey] | undefined {
    return this.configuration[key];
  }

  public has<TKey extends keyof TSchema>(key: TKey): boolean {
    return Object.hasOwn(this.configuration, key);
  }

  public set<TKey extends keyof TSchema>(key: TKey, value: TSchema[TKey]): void {
    if (Object.is(this.configuration[key], value)) {
      return;
    }

    this.configuration[key] = value;
    this._isDirty = true;

    this.notify(key, value);
  }

  public reset<TKey extends keyof TSchema>(key: TKey): void {
    if (!Object.hasOwn(this.configuration, key)) {
      return;
    }

    delete this.configuration[key];
    this._isDirty = true;

    this.notify(key, undefined);
  }

  public subscribe<TKey extends keyof TSchema>(
    key: TKey,
    listener: ConfigurationListener<TSchema[TKey]>,
  ): () => void {
    let listeners = this.listeners.get(key);

    if (!listeners) {
      listeners = new Set<ConfigurationListener<unknown>>();
      this.listeners.set(key, listeners);
    }

    listeners.add(listener as ConfigurationListener<unknown>);

    return () => {
      listeners?.delete(listener as ConfigurationListener<unknown>);

      if (listeners?.size === 0) {
        this.listeners.delete(key);
      }
    };
  }

  public async load(): Promise<void> {
    if (!this.store) {
      return;
    }

    const stored = await this.store.load();

    if (stored) {
      this.configuration = {
        ...this.configuration,
        ...stored,
      };
    }

    this._isDirty = false;
  }

  public async save(): Promise<void> {
    if (!this.store || !this._isDirty) {
      return;
    }

    await this.store.save(this.configuration);

    this._isDirty = false;
  }

  private notify<TKey extends keyof TSchema>(key: TKey, value: TSchema[TKey] | undefined): void {
    const listeners = this.listeners.get(key);

    if (!listeners) {
      return;
    }

    for (const listener of listeners) {
      listener(value);
    }
  }
}

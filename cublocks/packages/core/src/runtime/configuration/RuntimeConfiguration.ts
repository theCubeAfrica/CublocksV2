export interface RuntimeConfiguration<TSchema extends object> {
  get<TKey extends keyof TSchema>(key: TKey): TSchema[TKey] | undefined;

  has<TKey extends keyof TSchema>(key: TKey): boolean;

  set<TKey extends keyof TSchema>(key: TKey, value: TSchema[TKey]): void;

  reset<TKey extends keyof TSchema>(key: TKey): void;

  subscribe<TKey extends keyof TSchema>(
    key: TKey,
    listener: (value: TSchema[TKey] | undefined) => void,
  ): () => void;

  load(): Promise<void>;

  save(): Promise<void>;
}

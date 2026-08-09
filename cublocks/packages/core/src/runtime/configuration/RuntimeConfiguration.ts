export type ConfigurationChangeHandler<TSchema, TKey extends keyof TSchema> = (
  value: TSchema[TKey],
  previousValue: TSchema[TKey] | undefined,
) => void;

export interface RuntimeConfiguration<TSchema> {
  get<TKey extends keyof TSchema>(key: TKey): TSchema[TKey] | undefined;

  has<TKey extends keyof TSchema>(key: TKey): boolean;

  set<TKey extends keyof TSchema>(key: TKey, value: TSchema[TKey]): void;

  reset<TKey extends keyof TSchema>(key: TKey): void;

  subscribe<TKey extends keyof TSchema>(
    key: TKey,
    handler: ConfigurationChangeHandler<TSchema, TKey>,
  ): () => void;
}

export interface RuntimeConfiguration<TSchema> {
  get<TKey extends keyof TSchema>(key: TKey): TSchema[TKey] | undefined;

  has<TKey extends keyof TSchema>(key: TKey): boolean;

  set<TKey extends keyof TSchema>(key: TKey, value: TSchema[TKey]): void;
}

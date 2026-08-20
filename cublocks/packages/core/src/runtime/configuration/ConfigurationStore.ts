export interface ConfigurationStore<TSchema> {
  load(): Promise<Partial<TSchema> | undefined>;

  save(configuration: TSchema): Promise<void>;
}

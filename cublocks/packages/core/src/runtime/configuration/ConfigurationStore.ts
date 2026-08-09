export interface ConfigurationStore<TSchema> {
  load(): Promise<Partial<TSchema>>;

  save(configuration: Partial<TSchema>): Promise<void>;
}

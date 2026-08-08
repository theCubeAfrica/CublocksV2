/**
 * Stores services owned by a single runtime instance.
 *
 * The registry is mutable during runtime construction and becomes
 * locked when runtime initialization begins.
 */
export class ServiceRegistry {
  private readonly services = new Map<unknown, unknown>();
  private locked = false;

  /**
   * Registers a service using its constructor as the service key.
   */
  public register<TService>(
    token: abstract new (...args: never[]) => TService,
    service: TService,
  ): void {
    this.assertUnlocked();

    if (this.services.has(token)) {
      throw new Error("Service is already registered.");
    }

    this.services.set(token, service);
  }

  /**
   * Returns a registered service.
   */
  public get<TService>(token: abstract new (...args: never[]) => TService): TService {
    const service = this.services.get(token);

    if (service === undefined) {
      throw new Error("Service is not registered.");
    }

    return service as TService;
  }

  /**
   * Determines whether a service is registered.
   */
  public has<TService>(token: abstract new (...args: never[]) => TService): boolean {
    return this.services.has(token);
  }

  /**
   * Locks the registry.
   *
   * Once locked, services cannot be registered.
   */
  public lock(): void {
    this.locked = true;
  }

  /**
   * Returns whether the registry is locked.
   */
  public get isLocked(): boolean {
    return this.locked;
  }

  private assertUnlocked(): void {
    if (this.locked) {
      throw new Error("Service registry is locked.");
    }
  }
}

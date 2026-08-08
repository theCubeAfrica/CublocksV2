/**
 * Stores services owned by a single runtime instance.
 *
 * Services can be registered while the runtime is being constructed.
 * Once the registry is locked, its service graph cannot be modified.
 */
export class ServiceRegistry {
  private readonly services = new Map<unknown, unknown>();
  private locked = false;

  /**
   * Registers a service using its constructor as its type-safe token.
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
   * Retrieves a registered service.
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
   * Prevents further service registration.
   */
  public lock(): void {
    this.locked = true;
  }

  /**
   * Indicates whether the registry is locked.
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

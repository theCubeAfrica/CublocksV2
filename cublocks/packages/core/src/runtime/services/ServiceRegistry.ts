export type ServiceToken<TService> = abstract new (...args: never[]) => TService;

export interface ServiceRegistration<TService> {
  readonly token: ServiceToken<TService>;
  readonly service: TService;
  readonly dependencies: readonly ServiceToken<unknown>[];
}

/**
 * Stores services owned by a single runtime instance.
 *
 * Services can be registered while the runtime is being constructed.
 * Once the registry is locked, its service graph cannot be modified.
 */
export class ServiceRegistry {
  private readonly services = new Map<ServiceToken<unknown>, ServiceRegistration<unknown>>();

  private locked = false;

  /**
   * Registers a service.
   */
  public register<TService>(
    token: ServiceToken<TService>,
    service: TService,
    dependencies: readonly ServiceToken<unknown>[] = [],
  ): void {
    this.assertUnlocked();

    if (this.services.has(token)) {
      throw new Error("Service is already registered.");
    }

    for (const dependency of dependencies) {
      if (dependency === token) {
        throw new Error("A service cannot depend on itself.");
      }
    }

    this.services.set(token, {
      token,
      service,
      dependencies,
    });
  }

  /**
   * Retrieves a registered service.
   */
  public get<TService>(token: ServiceToken<TService>): TService {
    const registration = this.services.get(token);

    if (registration === undefined) {
      throw new Error("Service is not registered.");
    }

    return registration.service as TService;
  }

  /**
   * Determines whether a service is registered.
   */
  public has<TService>(token: ServiceToken<TService>): boolean {
    return this.services.has(token);
  }

  /**
   * Returns a read-only snapshot of the service registrations.
   *
   * The underlying registry remains private and cannot be mutated
   * through this collection.
   */
  public get registrations(): readonly ServiceRegistration<unknown>[] {
    return [...this.services.values()];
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

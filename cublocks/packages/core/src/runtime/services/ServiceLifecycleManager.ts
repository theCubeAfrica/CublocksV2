import type { RuntimeService } from "./RuntimeService";
import type { ServiceRegistration, ServiceRegistry, ServiceToken } from "./ServiceRegistry";
/**
 * Coordinates initialization and shutdown of runtime services.
 *
 * Dependencies are initialized before the services that depend on them.
 * Shutdown occurs in the reverse order.
 */
export class ServiceLifecycleManager {
  private readonly initialized: ServiceRegistration<unknown>[] = [];

  public constructor(private readonly registry: ServiceRegistry) {}

  /**
   * Initializes all registered services in dependency order.
   *
   * If initialization fails, successfully initialized services are
   * shut down in reverse order before the original error is rethrown.
   */
  public async initialize(): Promise<void> {
    this.registry.lock();

    const ordered = this.resolveInitializationOrder();

    try {
      for (const registration of ordered) {
        await this.initializeService(registration);
        this.initialized.push(registration);
      }
    } catch (error) {
      await this.rollback();

      throw error;
    }
  }

  /**
   * Shuts down initialized services in reverse initialization order.
   */
  public async shutdown(): Promise<void> {
    for (const registration of [...this.initialized].reverse()) {
      await this.shutdownService(registration);
    }

    this.initialized.length = 0;
  }

  private async initializeService(registration: ServiceRegistration<unknown>): Promise<void> {
    const service = registration.service as RuntimeService;

    if (service.initialize !== undefined) {
      await service.initialize();
    }
  }

  private async shutdownService(registration: ServiceRegistration<unknown>): Promise<void> {
    const service = registration.service as RuntimeService;

    if (service.shutdown !== undefined) {
      await service.shutdown();
    }
  }

  private async rollback(): Promise<void> {
    for (const registration of [...this.initialized].reverse()) {
      await this.shutdownService(registration);
    }

    this.initialized.length = 0;
  }

  private resolveInitializationOrder(): ServiceRegistration<unknown>[] {
    const registrations = this.registry.registrations;

    const registrationMap = new Map<ServiceToken<unknown>, ServiceRegistration<unknown>>();

    for (const registration of registrations) {
      registrationMap.set(registration.token, registration);
    }

    const visiting = new Set<ServiceToken<unknown>>();
    const visited = new Set<ServiceToken<unknown>>();
    const ordered: ServiceRegistration<unknown>[] = [];

    const visit = (token: ServiceToken<unknown>): void => {
      if (visited.has(token)) {
        return;
      }

      if (visiting.has(token)) {
        throw new Error("Circular service dependency detected.");
      }

      const registration = registrationMap.get(token);

      if (registration === undefined) {
        throw new Error("Service dependency is not registered.");
      }

      visiting.add(token);

      for (const dependency of registration.dependencies) {
        visit(dependency);
      }

      visiting.delete(token);
      visited.add(token);
      ordered.push(registration);
    };

    for (const registration of registrations) {
      visit(registration.token);
    }

    return ordered;
  }
}

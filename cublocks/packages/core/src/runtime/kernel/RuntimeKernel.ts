import { RuntimeContext } from "../context/RuntimeContext";
import { RuntimeState } from "../lifecycle/RuntimeState";
import { ServiceLifecycleManager } from "../services/ServiceLifecycleManager";
import { ServiceRegistry } from "../services/ServiceRegistry";

const VALID_TRANSITIONS: Readonly<Record<RuntimeState, readonly RuntimeState[]>> = {
  [RuntimeState.Created]: [RuntimeState.Initializing],
  [RuntimeState.Initializing]: [RuntimeState.Running, RuntimeState.Failed],
  [RuntimeState.Running]: [RuntimeState.Stopping],
  [RuntimeState.Stopping]: [RuntimeState.Stopped],
  [RuntimeState.Stopped]: [RuntimeState.Disposed],
  [RuntimeState.Failed]: [RuntimeState.Disposed],
  [RuntimeState.Disposed]: [],
};

/**
 * Internal runtime coordinator responsible for lifecycle management.
 */
export class RuntimeKernel {
  private readonly _context: RuntimeContext;
  private readonly _services: ServiceRegistry;
  private readonly _serviceLifecycle: ServiceLifecycleManager;

  public constructor(
    context: RuntimeContext = new RuntimeContext(),
    services: ServiceRegistry = new ServiceRegistry(),
  ) {
    this._context = context;
    this._services = services;
    this._serviceLifecycle = new ServiceLifecycleManager(services);
  }

  public get context(): RuntimeContext {
    return this._context;
  }

  public get state(): RuntimeState {
    return this._context.state;
  }

  /**
   * Provides access to the internal service registry.
   *
   * This is intentionally an internal RuntimeKernel API and is not
   * exposed through PlatformRuntime.
   */
  public get services(): ServiceRegistry {
    return this._services;
  }

  public async initialize(): Promise<void> {
    this.transitionTo(RuntimeState.Initializing);

    try {
      await this._serviceLifecycle.initialize();

      this.transitionTo(RuntimeState.Running);
    } catch (error) {
      this.transitionTo(RuntimeState.Failed);

      throw error;
    }
  }

  public async shutdown(): Promise<void> {
    if (this.state === RuntimeState.Failed) {
      await this._serviceLifecycle.shutdown();

      this.transitionTo(RuntimeState.Disposed);

      return;
    }

    this.transitionTo(RuntimeState.Stopping);

    await this._serviceLifecycle.shutdown();

    this.transitionTo(RuntimeState.Stopped);
    this.transitionTo(RuntimeState.Disposed);
  }
  private transitionTo(nextState: RuntimeState): void {
    if (!VALID_TRANSITIONS[this.state].includes(nextState)) {
      throw new Error(`Invalid runtime state transition: ${this.state} -> ${nextState}`);
    }

    this._context.setState(nextState);
  }
}

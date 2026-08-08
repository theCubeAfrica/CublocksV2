import { RuntimeContext } from "../context/RuntimeContext";
import { RuntimeState } from "../lifecycle/RuntimeState";

/**
 * Internal runtime coordinator responsible for lifecycle management.
 *
 * RuntimeKernel is intentionally not part of the public Cublocks API.
 */
export class RuntimeKernel {
  private readonly _context: RuntimeContext;

  public constructor(context: RuntimeContext = new RuntimeContext()) {
    this._context = context;
  }

  /**
   * Gets the runtime context.
   */
  public get context(): RuntimeContext {
    return this._context;
  }

  /**
   * Gets the current runtime state.
   */
  public get state(): RuntimeState {
    return this._context.state;
  }

  /**
   * Initializes the runtime.
   */
  public async initialize(): Promise<void> {
    this.transitionTo(RuntimeState.Initializing);

    this.transitionTo(RuntimeState.Running);
  }

  /**
   * Shuts down the runtime.
   */
  public async shutdown(): Promise<void> {
    this.transitionTo(RuntimeState.Stopping);

    this.transitionTo(RuntimeState.Stopped);

    this.transitionTo(RuntimeState.Disposed);
  }

  /**
   * Transitions the runtime to a new lifecycle state.
   */
  private transitionTo(nextState: RuntimeState): void {
    if (!this.canTransition(this.state, nextState)) {
      throw new Error(`Invalid runtime state transition: ${this.state} -> ${nextState}`);
    }

    this._context.setState(nextState);
  }

  /**
   * Determines whether a lifecycle transition is valid.
   */
  private canTransition(currentState: RuntimeState, nextState: RuntimeState): boolean {
    const transitions: Record<RuntimeState, readonly RuntimeState[]> = {
      [RuntimeState.Created]: [RuntimeState.Initializing],
      [RuntimeState.Initializing]: [RuntimeState.Running],
      [RuntimeState.Running]: [RuntimeState.Stopping],
      [RuntimeState.Stopping]: [RuntimeState.Stopped],
      [RuntimeState.Stopped]: [RuntimeState.Disposed],
      [RuntimeState.Disposed]: [],
    };

    return transitions[currentState].includes(nextState);
  }
}

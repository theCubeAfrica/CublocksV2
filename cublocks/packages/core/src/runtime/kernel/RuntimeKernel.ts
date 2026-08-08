import { RuntimeContext } from "../context/RuntimeContext";
import { RuntimeState } from "../lifecycle/RuntimeState";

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
 *
 * RuntimeKernel is intentionally not part of the public Cublocks API.
 */
export class RuntimeKernel {
  private readonly _context: RuntimeContext;

  public constructor(context: RuntimeContext = new RuntimeContext()) {
    this._context = context;
  }

  public get context(): RuntimeContext {
    return this._context;
  }

  public get state(): RuntimeState {
    return this._context.state;
  }

  public async initialize(): Promise<void> {
    this.transitionTo(RuntimeState.Initializing);
    this.transitionTo(RuntimeState.Running);
  }

  public async shutdown(): Promise<void> {
    this.transitionTo(RuntimeState.Stopping);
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

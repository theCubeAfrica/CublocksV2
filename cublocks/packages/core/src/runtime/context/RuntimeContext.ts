import { createRuntimeIdentifier } from "../identity/RuntimeIdentifier";
import { RuntimeState } from "../lifecycle/RuntimeState";

/**
 * Stores the runtime metadata shared throughout the lifetime
 * of a Cublocks Platform Runtime instance.
 *
 * RuntimeContext is intentionally passive. Lifecycle behavior
 * belongs to RuntimeKernel.
 */
export class RuntimeContext {
  private _state: RuntimeState;

  /**
   * Creates a new runtime context.
   */
  public constructor() {
    this.id = createRuntimeIdentifier();
    this.createdAt = new Date();
    this._state = RuntimeState.Created;
  }

  /**
   * Unique identifier of this runtime instance.
   */
  public readonly id: string;

  /**
   * Time at which this runtime context was created.
   */
  public readonly createdAt: Date;

  /**
   * Current lifecycle state of the runtime.
   */
  public get state(): RuntimeState {
    return this._state;
  }

  /**
   * Updates the runtime lifecycle state.
   *
   * This method is intentionally kept out of the public package API.
   * RuntimeKernel is responsible for lifecycle transitions.
   */
  public setState(state: RuntimeState): void {
    this._state = state;
  }
}

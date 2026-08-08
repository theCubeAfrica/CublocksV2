/**
 * Represents the lifecycle state of the Cublocks Platform Runtime.
 */
export enum RuntimeState {
  /**
   * The runtime has been constructed but has not started initialization.
   */
  Created = "created",

  /**
   * The runtime is currently initializing.
   */
  Initializing = "initializing",

  /**
   * The runtime is fully initialized and operational.
   */
  Running = "running",

  /**
   * The runtime is currently shutting down.
   */
  Stopping = "stopping",

  /**
   * The runtime has stopped.
   */
  Stopped = "stopped",

  Failed = "failed",

  /**
   * The runtime has released its resources.
   */
  Disposed = "disposed",
}

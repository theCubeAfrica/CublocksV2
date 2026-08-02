/**
 * Represents the lifecycle state of the Cublocks Platform Runtime.
 *
 * This state describes the operational lifecycle of the runtime itself,
 * not the state of domain objects such as Workspaces or Documents.
 */
export enum RuntimeState {
  /**
   * The runtime has been constructed but has not started initialization.
   */
  Created = "created",

  /**
   * The runtime is initializing internal services.
   */
  Initializing = "initializing",

  /**
   * The runtime is fully initialized and operational.
   */
  Running = "running",

  /**
   * The runtime is shutting down.
   */
  Stopping = "stopping",

  /**
   * The runtime has stopped.
   */
  Stopped = "stopped",

  /**
   * The runtime has released all resources.
   */
  Disposed = "disposed",
}

import { PlatformRuntime } from "./PlatformRuntime";

/**
 * Creates a new Cublocks Platform Runtime.
 *
 * This factory provides the construction boundary for the runtime
 * so runtime configuration can evolve without changing PlatformRuntime's
 * public API.
 */
export function createPlatformRuntime(): PlatformRuntime {
  return new PlatformRuntime();
}

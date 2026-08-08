/**
 * Creates a unique identifier for a runtime instance.
 */
export function createRuntimeIdentifier(): string {
  return crypto.randomUUID();
}

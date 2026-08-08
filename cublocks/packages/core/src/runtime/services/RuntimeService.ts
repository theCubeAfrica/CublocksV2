/**
 * Optional lifecycle hooks implemented by runtime-owned services.
 */
export interface RuntimeService {
  initialize?(): Promise<void>;
  shutdown?(): Promise<void>;
}

import type { WorkspaceMetadata } from "./WorkspaceMetadata";

export interface WorkspaceStore {
  load(): Promise<readonly WorkspaceMetadata[]>;

  save(workspaces: readonly WorkspaceMetadata[]): Promise<void>;
}

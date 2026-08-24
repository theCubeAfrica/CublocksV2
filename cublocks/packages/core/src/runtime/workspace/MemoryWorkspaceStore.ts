import type { WorkspaceMetadata } from "./WorkspaceMetadata";
import type { WorkspaceStore } from "./WorkspaceStore";

export class MemoryWorkspaceStore implements WorkspaceStore {
  private workspaces: WorkspaceMetadata[];

  public constructor(initial: readonly WorkspaceMetadata[] = []) {
    this.workspaces = [...initial];
  }

  public async load(): Promise<readonly WorkspaceMetadata[]> {
    return this.workspaces.map((workspace) => ({
      ...workspace,
    }));
  }

  public async save(workspaces: readonly WorkspaceMetadata[]): Promise<void> {
    this.workspaces = workspaces.map((workspace) => ({
      ...workspace,
    }));
  }
}

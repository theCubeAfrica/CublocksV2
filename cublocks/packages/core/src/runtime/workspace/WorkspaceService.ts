import { Workspace } from "./Workspace";

export class WorkspaceService {
  private readonly workspaces = new Map<string, Workspace>();

  private _current: Workspace | undefined;

  public get current(): Workspace | undefined {
    return this._current;
  }

  public create(name: string): Workspace {
    const workspace = new Workspace(name);

    this.workspaces.set(workspace.id, workspace);

    return workspace;
  }

  public get(id: string): Workspace {
    const workspace = this.workspaces.get(id);

    if (!workspace) {
      throw new Error("Workspace is not registered.");
    }

    return workspace;
  }

  public open(id: string): Workspace {
    const workspace = this.get(id);

    if (this._current !== undefined) {
      throw new Error("A workspace is already open.");
    }

    workspace.open();
    this._current = workspace;

    return workspace;
  }

  public close(): void {
    if (this._current === undefined) {
      throw new Error("No workspace is currently open.");
    }

    this._current.close();
    this._current = undefined;
  }

  public has(id: string): boolean {
    return this.workspaces.has(id);
  }
}

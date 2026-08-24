import type { RuntimeService } from "../services/RuntimeService";
import { Workspace } from "./Workspace";
import type { WorkspaceMetadata } from "./WorkspaceMetadata";
import type { WorkspaceStore } from "./WorkspaceStore";

export class WorkspaceService implements RuntimeService {
  private readonly workspaces = new Map<string, Workspace>();

  private _current: Workspace | undefined;

  private readonly store: WorkspaceStore | undefined;

  private dirty = false;

  public constructor(store?: WorkspaceStore) {
    this.store = store;
  }

  public get current(): Workspace | undefined {
    return this._current;
  }

  public get isDirty(): boolean {
    return this.dirty;
  }

  public create(name: string): Workspace {
    const workspace = new Workspace(name);

    this.workspaces.set(workspace.id, workspace);
    this.dirty = true;

    return workspace;
  }

  public get(id: string): Workspace {
    const workspace = this.workspaces.get(id);

    if (!workspace) {
      throw new Error("Workspace is not registered.");
    }

    return workspace;
  }

  public has(id: string): boolean {
    return this.workspaces.has(id);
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

  public async initialize(): Promise<void> {
    await this.load();
  }

  public async shutdown(): Promise<void> {
    await this.save();
  }

  public async load(): Promise<void> {
    if (!this.store) {
      return;
    }

    const metadata = await this.store.load();

    this.workspaces.clear();

    for (const item of metadata) {
      const workspace = new Workspace(item.name, {
        id: item.id,
      });

      this.workspaces.set(workspace.id, workspace);
    }

    this._current = undefined;
    this.dirty = false;
  }

  public async save(): Promise<void> {
    if (!this.store || !this.dirty) {
      return;
    }

    const metadata: WorkspaceMetadata[] = [...this.workspaces.values()].map((workspace) => ({
      id: workspace.id,
      name: workspace.name,
    }));

    await this.store.save(metadata);

    this.dirty = false;
  }
}

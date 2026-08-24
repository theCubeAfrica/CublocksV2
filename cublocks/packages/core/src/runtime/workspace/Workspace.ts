import { createRuntimeIdentifier } from "../identity/RuntimeIdentifier";
import { WorkspaceState } from "./WorkspaceState";

export class Workspace {
  private _state: WorkspaceState;

  public readonly id: string;

  public readonly name: string;

  public constructor(name: string) {
    if (name.trim().length === 0) {
      throw new Error("Workspace name cannot be empty.");
    }

    this.id = createRuntimeIdentifier();
    this.name = name;
    this._state = WorkspaceState.Created;
  }

  public get state(): WorkspaceState {
    return this._state;
  }

  public open(): void {
    if (this._state !== WorkspaceState.Created) {
      throw new Error(
        `Invalid workspace state transition: ${this._state} -> ${WorkspaceState.Open}`,
      );
    }

    this._state = WorkspaceState.Open;
  }

  public close(): void {
    if (this._state !== WorkspaceState.Open) {
      throw new Error(
        `Invalid workspace state transition: ${this._state} -> ${WorkspaceState.Closed}`,
      );
    }

    this._state = WorkspaceState.Closed;
  }
}

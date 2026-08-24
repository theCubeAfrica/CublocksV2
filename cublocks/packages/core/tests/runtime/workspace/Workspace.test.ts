import { describe, expect, it } from "vitest";

import { Workspace } from "../../../src/runtime/workspace/Workspace";
import { WorkspaceState } from "../../../src/runtime/workspace/WorkspaceState";

describe("Workspace", () => {
  it("starts in the Created state", () => {
    const workspace = new Workspace("Cublocks");

    expect(workspace.state).toBe(WorkspaceState.Created);
  });

  it("creates a unique identifier", () => {
    const first = new Workspace("First");
    const second = new Workspace("Second");

    expect(first.id).not.toBe(second.id);
  });

  it("stores its name", () => {
    const workspace = new Workspace("Cublocks Project");

    expect(workspace.name).toBe("Cublocks Project");
  });

  it("rejects an empty name", () => {
    expect(() => new Workspace("")).toThrow("Workspace name cannot be empty.");
  });

  it("opens a workspace", () => {
    const workspace = new Workspace("Cublocks");

    workspace.open();

    expect(workspace.state).toBe(WorkspaceState.Open);
  });

  it("closes an open workspace", () => {
    const workspace = new Workspace("Cublocks");

    workspace.open();
    workspace.close();

    expect(workspace.state).toBe(WorkspaceState.Closed);
  });

  it("rejects opening an already open workspace", () => {
    const workspace = new Workspace("Cublocks");

    workspace.open();

    expect(() => workspace.open()).toThrow("Invalid workspace state transition");
  });

  it("rejects closing a workspace that is not open", () => {
    const workspace = new Workspace("Cublocks");

    expect(() => workspace.close()).toThrow("Invalid workspace state transition");
  });
});

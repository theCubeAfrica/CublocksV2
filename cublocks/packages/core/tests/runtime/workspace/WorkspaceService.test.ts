import { describe, expect, it } from "vitest";

import { WorkspaceService } from "../../../src/runtime/workspace/WorkspaceService";
import { WorkspaceState } from "../../../src/runtime/workspace/WorkspaceState";

describe("WorkspaceService", () => {
  it("creates a workspace", () => {
    const service = new WorkspaceService();

    const workspace = service.create("Cublocks");

    expect(workspace.name).toBe("Cublocks");
    expect(service.has(workspace.id)).toBe(true);
  });

  it("retrieves a workspace by id", () => {
    const service = new WorkspaceService();

    const workspace = service.create("Cublocks");

    expect(service.get(workspace.id)).toBe(workspace);
  });

  it("rejects unknown workspace ids", () => {
    const service = new WorkspaceService();

    expect(() => service.get("unknown")).toThrow("Workspace is not registered.");
  });

  it("opens a workspace", () => {
    const service = new WorkspaceService();

    const workspace = service.create("Cublocks");

    const opened = service.open(workspace.id);

    expect(opened).toBe(workspace);
    expect(workspace.state).toBe(WorkspaceState.Open);
    expect(service.current).toBe(workspace);
  });

  it("allows only one open workspace", () => {
    const service = new WorkspaceService();

    const first = service.create("First");
    const second = service.create("Second");

    service.open(first.id);

    expect(() => service.open(second.id)).toThrow("A workspace is already open.");
  });

  it("closes the current workspace", () => {
    const service = new WorkspaceService();

    const workspace = service.create("Cublocks");

    service.open(workspace.id);
    service.close();

    expect(workspace.state).toBe(WorkspaceState.Closed);
    expect(service.current).toBeUndefined();
  });

  it("rejects closing when no workspace is open", () => {
    const service = new WorkspaceService();

    expect(() => service.close()).toThrow("No workspace is currently open.");
  });
});

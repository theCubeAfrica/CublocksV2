import { describe, expect, it } from "vitest";

import { MemoryWorkspaceStore } from "../../../src/runtime/workspace/MemoryWorkspaceStore";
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

  describe("MemoryWorkspaceStore", () => {
    it("starts empty", async () => {
      const store = new MemoryWorkspaceStore();

      await expect(store.load()).resolves.toEqual([]);
    });

    it("loads initial metadata", async () => {
      const initial: WorkspaceMetadata[] = [
        {
          id: "workspace-1",
          name: "Cublocks",
        },
      ];

      const store = new MemoryWorkspaceStore(initial);

      await expect(store.load()).resolves.toEqual(initial);
    });

    it("saves workspace metadata", async () => {
      const store = new MemoryWorkspaceStore();

      const metadata: WorkspaceMetadata[] = [
        {
          id: "workspace-1",
          name: "Cublocks",
        },
        {
          id: "workspace-2",
          name: "Demo",
        },
      ];

      await store.save(metadata);

      await expect(store.load()).resolves.toEqual(metadata);
    });

    it("returns copies of metadata", async () => {
      const store = new MemoryWorkspaceStore([
        {
          id: "workspace-1",
          name: "Cublocks",
        },
      ]);

      const loaded = await store.load();

      expect(loaded[0]).not.toBeUndefined();
      expect(loaded[0]).not.toBe((await store.load())[0]);
    });
  });
  it("loads workspaces during initialization", async () => {
    const store = new MemoryWorkspaceStore([
      {
        id: "workspace-1",
        name: "Cublocks",
      },
    ]);

    const service = new WorkspaceService(store);

    await service.initialize();

    const workspace = service.get("workspace-1");

    expect(workspace.id).toBe("workspace-1");
    expect(workspace.name).toBe("Cublocks");
    expect(workspace.state).toBe(WorkspaceState.Created);
    expect(service.isDirty).toBe(false);
  });

  it("saves workspaces during shutdown", async () => {
    const store = new MemoryWorkspaceStore();
    const service = new WorkspaceService(store);

    const workspace = service.create("Cublocks");

    expect(service.isDirty).toBe(true);

    await service.shutdown();

    expect(service.isDirty).toBe(false);
    expect(await store.load()).toEqual([
      {
        id: workspace.id,
        name: workspace.name,
      },
    ]);
  });
});

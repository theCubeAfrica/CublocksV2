import { describe, expect, it } from "vitest";

import { MemoryWorkspaceStore } from "../../../src/runtime/workspace/MemoryWorkspaceStore";
import type { WorkspaceMetadata } from "../../../src/runtime/workspace/WorkspaceMetadata";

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

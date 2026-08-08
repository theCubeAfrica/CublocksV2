import { describe, expect, it } from "vitest";

import { RuntimeState } from "../../src/runtime/lifecycle/RuntimeState";

describe("RuntimeState", () => {
  it("should expose all runtime lifecycle states", () => {
    expect(Object.values(RuntimeState)).toEqual([
      "created",
      "initializing",
      "running",
      "stopping",
      "stopped",
      "failed",
      "disposed",
    ]);
  });

  it("should define exactly seven lifecycle states", () => {
    expect(Object.values(RuntimeState)).toHaveLength(7);
  });
});

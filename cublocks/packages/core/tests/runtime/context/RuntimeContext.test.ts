import { describe, expect, it } from "vitest";

import { RuntimeContext } from "../../../src/runtime/context/RuntimeContext";
import { RuntimeState } from "../../../src/runtime/lifecycle/RuntimeState";

describe("RuntimeContext", () => {
  it("creates a runtime identifier", () => {
    const context = new RuntimeContext();

    expect(context.id).toBeTruthy();
  });

  it("starts in the Created state", () => {
    const context = new RuntimeContext();

    expect(context.state).toBe(RuntimeState.Created);
  });

  it("stores the creation time", () => {
    const context = new RuntimeContext();

    expect(context.createdAt).toBeInstanceOf(Date);
  });
});

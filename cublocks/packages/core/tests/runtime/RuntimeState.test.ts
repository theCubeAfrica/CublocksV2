import { describe, expect, it } from "vitest";
import { RuntimeState } from "../../src/runtime";

describe("RuntimeState", () => {
  it("should expose all runtime lifecycle states", () => {
    expect(RuntimeState.Created).toBe("created");
    expect(RuntimeState.Initializing).toBe("initializing");
    expect(RuntimeState.Running).toBe("running");
    expect(RuntimeState.Stopping).toBe("stopping");
    expect(RuntimeState.Stopped).toBe("stopped");
    expect(RuntimeState.Disposed).toBe("disposed");
  });

  it("should define exactly six lifecycle states", () => {
    expect(Object.values(RuntimeState)).toHaveLength(6);
  });
});

import { describe, expect, it } from "vitest";
import "./index";

declare global {
  interface Window {
    customCards?: Array<Record<string, unknown>>;
  }
}

describe("index registration", () => {
  it("registers the chore card once", () => {
    const registered = (window.customCards ?? []).filter(
      (card) => card.type === "ha-chore-card",
    );
    expect(registered).toHaveLength(1);
    expect(registered[0].name).toBe("周期任务");
  });
});

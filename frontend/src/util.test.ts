import { describe, expect, it } from "vitest";
import { formatPercent, todayIso } from "./util";

describe("util", () => {
  it("formats local date", () => {
    expect(todayIso(new Date("2026-12-01T23:30:00+08:00"))).toBe("2026-12-01");
  });

  it("formats percentages", () => {
    expect(formatPercent(0.833)).toBe("83%");
    expect(formatPercent(1)).toBe("100%");
    expect(formatPercent(null)).toBe("—");
  });
});

import { describe, expect, it } from "vitest";
import { deviationText, statusText, t } from "./i18n";

describe("i18n", () => {
  it("formats status text in Chinese and English", () => {
    expect(statusText(-3, "zh-Hans")).toBe("逾期 3 天");
    expect(statusText(0, "zh-Hans")).toBe("今天到期");
    expect(statusText(5, "zh-Hans")).toBe("还有 5 天");
    expect(statusText(2, "en")).toBe("2 days left");
  });

  it("formats deviation text", () => {
    expect(deviationText(-3, "zh")).toBe("提前 3 天");
    expect(deviationText(2, "zh")).toBe("逾期 2 天");
    expect(deviationText(0, "zh")).toBe("准时");
  });

  it("replaces placeholders and falls back to key", () => {
    expect(t("zh", "daysLeft", { n: 4 })).toBe("还有 4 天");
    expect(t("en", "missing.key")).toBe("missing.key");
  });
});

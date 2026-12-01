import { fixture, html } from "@open-wc/testing";
import { describe, expect, it, vi } from "vitest";
import type { HassLike } from "./types";
// 副作用导入触发 @customElement 注册；仅类型使用时 esbuild 会消除值导入，
// 导致 fixture 时 ha-chore-card-editor 未注册、setConfig 不存在。
import "./editor";
import { HaChoreCardEditor } from "./editor";

const hass = { language: "zh-Hans" } as unknown as HassLike;

describe("HaChoreCardEditor", () => {
  it("emits config-changed when the title changes", async () => {
    const editor = await fixture<HaChoreCardEditor>(html`
      <ha-chore-card-editor .hass=${hass}></ha-chore-card-editor>
    `);
    editor.setConfig({ title: "家务", default_filter: "overdue" });
    await editor.updateComplete;

    const changed = vi.fn();
    editor.addEventListener("config-changed", changed);
    const input = editor.shadowRoot!.querySelector<HTMLInputElement>(".field-title")!;
    input.value = "日常事务";
    input.dispatchEvent(new Event("input"));

    expect(changed).toHaveBeenCalledOnce();
    const event = changed.mock.calls[0][0] as CustomEvent<{ config: Record<string, unknown> }>;
    expect(event.detail.config.title).toBe("日常事务");
    expect(event.detail.config.default_filter).toBe("overdue");
  });

  it("emits config-changed when the filter changes", async () => {
    const editor = await fixture<HaChoreCardEditor>(html`
      <ha-chore-card-editor .hass=${hass}></ha-chore-card-editor>
    `);
    editor.setConfig({});
    await editor.updateComplete;

    const changed = vi.fn();
    editor.addEventListener("config-changed", changed);
    const select = editor.shadowRoot!.querySelector<HTMLSelectElement>(".field-filter")!;
    select.value = "week";
    select.dispatchEvent(new Event("change"));

    const event = changed.mock.calls[0][0] as CustomEvent<{ config: Record<string, unknown> }>;
    expect(event.detail.config.default_filter).toBe("week");
  });
});

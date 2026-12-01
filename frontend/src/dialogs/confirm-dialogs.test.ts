import { fixture, html } from "@open-wc/testing";
import { describe, expect, it, vi } from "vitest";
import type { HassLike, TaskSummary } from "../types";
// 副作用导入触发 @customElement 注册；仅类型使用会被 esbuild 消除导入。
import "./complete-dialog";
import "./delete-dialog";
import type { CompleteDialog } from "./complete-dialog";
import type { DeleteDialog } from "./delete-dialog";

function task(): TaskSummary {
  return {
    task_id: "t1",
    name: "拖地",
    icon: "mdi:broom",
    category: "家务",
    tags: [],
    due_date: "2026-12-01",
    days_until_due: -2,
    status: "overdue",
    recurrence: { type: "after_completion", interval_days: 7 },
    recurrence_summary: "每 7 天（按完成时间）",
    last_completed_at: null,
    reminders: { before_days: null, overdue_days: null },
  };
}

function makeHass(handler: (message: any) => any): HassLike {
  return {
    language: "zh-Hans",
    connection: {
      subscribeMessage: vi.fn().mockResolvedValue(() => {}),
      sendMessagePromise: vi.fn((message: any) => Promise.resolve(handler(message))),
    },
  } as unknown as HassLike;
}

// fixture 清理由 @open-wc/testing 自动注册，无需再手动清空 body。

describe("confirm dialogs", () => {
  it("previews and confirms completion", async () => {
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/preview_complete") {
        return { next_due: "2026-12-08" };
      }
      return { task: task() };
    });
    const element = await fixture<CompleteDialog>(html`
      <ha-chore-complete-dialog .open=${true} .task=${task()} .hass=${hass}>
      </ha-chore-complete-dialog>
    `);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));

    expect(element.shadowRoot!.textContent).toContain("完成后下次到期：2026-12-08");

    const completed = vi.fn();
    element.addEventListener("completed", completed);
    element.shadowRoot!.querySelector<HTMLButtonElement>(".confirm")!.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(hass.connection.sendMessagePromise).toHaveBeenCalledWith({
      type: "ha_chore/complete",
      task_id: "t1",
      completed_at: expect.any(String),
    });
    expect(completed).toHaveBeenCalledOnce();
  });

  it("deletes after confirmation", async () => {
    const hass = makeHass(() => ({ deleted: "t1" }));
    const element = await fixture<DeleteDialog>(html`
      <ha-chore-delete-dialog .open=${true} .task=${task()} .hass=${hass}>
      </ha-chore-delete-dialog>
    `);
    const deleted = vi.fn();
    element.addEventListener("deleted", deleted);
    element.shadowRoot!.querySelector<HTMLButtonElement>(".danger")!.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(hass.connection.sendMessagePromise).toHaveBeenCalledWith({
      type: "ha_chore/delete",
      task_id: "t1",
    });
    expect(deleted).toHaveBeenCalledOnce();
  });
});

import { fixture, html } from "@open-wc/testing";
import { describe, expect, it, vi } from "vitest";
import type { HassLike, TaskDetail, TaskSummary } from "../types";
// 副作用导入触发 @customElement 注册；仅类型使用会被 esbuild 消除导入。
import "./detail-dialog";
import type { DetailDialog } from "./detail-dialog";

function task(): TaskSummary {
  return {
    task_id: "t1",
    name: "换滤芯",
    icon: "mdi:air-filter",
    category: "家务",
    tags: ["月度"],
    due_date: "2026-12-05",
    days_until_due: 4,
    status: "ok",
    recurrence: { type: "fixed", preset: "monthly", day_of_month: 5 },
    recurrence_summary: "每月 5 号",
    last_completed_at: "2026-11-05",
    reminders: { before_days: [1], overdue_days: [1] },
  };
}

function detail(): TaskDetail {
  return {
    task: task(),
    stats: {
      total: 12,
      on_time_rate: 0.75,
      avg_deviation: -1.5,
      current_streak: 3,
      max_overdue: 4,
      avg_interval: 30,
      last_completed_at: "2026-11-05",
    },
    history: [
      {
        id: "h1",
        completed_at: "2026-11-05",
        logged_at: "2026-11-05T09:02:11+08:00",
        due_date_at_completion: "2026-11-05",
        deviation_days: 0,
        retroactive: false,
      },
    ],
    history_total: 21,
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

describe("DetailDialog", () => {
  it("renders stats and timeline, then loads more history", async () => {
    const second = {
      id: "h2",
      completed_at: "2026-10-05",
      logged_at: "2026-10-05T09:00:00+08:00",
      due_date_at_completion: "2026-10-05",
      deviation_days: 2,
      retroactive: true,
    };
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/get" && message.history_offset === 0) return detail();
      if (message.type === "ha_chore/get") {
        return { ...detail(), history: [second] };
      }
      return { task: task() };
    });

    const element = await fixture<DetailDialog>(html`
      <ha-chore-detail-dialog .open=${true} .taskId=${"t1"} .hass=${hass}>
      </ha-chore-detail-dialog>
    `);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));

    const text = element.shadowRoot!.textContent ?? "";
    expect(text).toContain("换滤芯");
    expect(text).toContain("75%");
    expect(text).toContain("提前 1.5 天");
    expect(text).toContain("2026-11-05");

    element.shadowRoot!.querySelector<HTMLButtonElement>(".load-more")!.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(hass.connection.sendMessagePromise).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: "ha_chore/get",
        task_id: "t1",
        history_offset: 1,
      }),
    );
    expect(element.shadowRoot!.textContent).toContain("2026-10-05");
    expect(element.shadowRoot!.textContent).toContain("补录");
  });

  it("undoes the latest completion and emits changed", async () => {
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/get") return detail();
      return { task: task() };
    });
    const element = await fixture<DetailDialog>(html`
      <ha-chore-detail-dialog .open=${true} .taskId=${"t1"} .hass=${hass}>
      </ha-chore-detail-dialog>
    `);
    await new Promise((resolve) => setTimeout(resolve));

    const changed = vi.fn();
    element.addEventListener("changed", changed);
    element.shadowRoot!.querySelector<HTMLButtonElement>(".undo")!.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(hass.connection.sendMessagePromise).toHaveBeenCalledWith({
      type: "ha_chore/undo_complete",
      task_id: "t1",
    });
    expect(changed).toHaveBeenCalledOnce();
  });

  it("shows a visible error and can retry a failed load", async () => {
    let attempts = 0;
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/get") {
        attempts += 1;
        if (attempts === 1) return Promise.reject(new Error("boom"));
        return detail();
      }
      return { task: task() };
    });

    const element = await fixture<DetailDialog>(html`
      <ha-chore-detail-dialog .open=${true} .taskId=${"t1"} .hass=${hass}>
      </ha-chore-detail-dialog>
    `);
    await new Promise((resolve) => setTimeout(resolve));
    expect(element.shadowRoot!.textContent).toContain("boom");

    element.shadowRoot!.querySelector<HTMLButtonElement>(".retry")!.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(element.shadowRoot!.textContent).toContain("换滤芯");
    expect(element.shadowRoot!.textContent).not.toContain("boom");
  });
});

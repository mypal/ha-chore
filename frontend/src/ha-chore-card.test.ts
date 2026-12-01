import { fixture, html } from "@open-wc/testing";
import { describe, expect, it, vi } from "vitest";
import type { HassLike, Snapshot, TaskSummary } from "./types";
// 副作用导入触发 @customElement 注册；仅类型使用时 esbuild 会消除值导入。
import "./ha-chore-card";
import { HaChoreCard } from "./ha-chore-card";

function task(overrides: Partial<TaskSummary>): TaskSummary {
  return {
    task_id: "t",
    name: "任务",
    icon: "mdi:check",
    category: null,
    tags: [],
    due_date: "2026-12-08",
    days_until_due: 7,
    status: "ok",
    recurrence: { type: "after_completion", interval_days: 7 },
    recurrence_summary: "每 7 天（按完成时间）",
    last_completed_at: null,
    reminders: { before_days: null, overdue_days: null },
    ...overrides,
  };
}

function makeHass(handler: (message: any) => any = () => ({})) {
  let push: ((snapshot: Snapshot) => void) | undefined;
  const unsubscribe = vi.fn();
  const hass = {
    language: "zh-Hans",
    connection: {
      subscribeMessage: vi.fn((callback: (snapshot: Snapshot) => void) => {
        push = callback;
        return Promise.resolve(unsubscribe);
      }),
      sendMessagePromise: vi.fn((message: any) => Promise.resolve(handler(message))),
    },
  } as unknown as HassLike;
  return { hass, unsubscribe, push: (snapshot: Snapshot) => push?.(snapshot) };
}

const snapshot: Snapshot = {
  server_date: "2026-12-01",
  tasks: [
    task({ task_id: "soon", name: "擦桌", days_until_due: 2 }),
    task({ task_id: "late", name: "拖地", days_until_due: -4, status: "overdue" }),
    task({ task_id: "today", name: "浇花", days_until_due: 0, status: "due_today" }),
  ],
};

describe("HaChoreCard", () => {
  it("subscribes, sorts overdue first and highlights them", async () => {
    const { hass, push } = makeHass();
    const card = await fixture<HaChoreCard>(html`<ha-chore-card .hass=${hass}></ha-chore-card>`);
    card.setConfig({ title: "家务" });
    await card.updateComplete;
    push(snapshot);
    await card.updateComplete;

    const rows = card.shadowRoot!.querySelectorAll<HTMLElement>(".task-row");
    expect(rows).toHaveLength(3);
    expect(rows[0].dataset.taskId).toBe("late");
    expect(rows[0].classList.contains("overdue")).toBe(true);
    expect(rows[1].dataset.taskId).toBe("today");
    expect(card.shadowRoot!.textContent).toContain("家务");
    expect(card.shadowRoot!.textContent).toContain("逾期 1 · 今日 1");
  });

  it("opens the complete dialog from the hot zone and filters overdue", async () => {
    const { hass, push } = makeHass();
    const card = await fixture<HaChoreCard>(html`<ha-chore-card .hass=${hass}></ha-chore-card>`);
    card.setConfig({});
    await card.updateComplete;
    push(snapshot);
    await card.updateComplete;

    card.shadowRoot!.querySelector<HTMLButtonElement>(".task-row .complete")!.click();
    await card.updateComplete;
    const dialog = card.shadowRoot!.querySelector("ha-chore-complete-dialog") as any;
    expect(dialog.open).toBe(true);
    expect(dialog.task.task_id).toBe("late");

    card.shadowRoot!.querySelector<HTMLButtonElement>('button[data-filter="overdue"]')!.click();
    await card.updateComplete;
    expect(card.shadowRoot!.querySelectorAll(".task-row")).toHaveLength(1);
  });

  it("opens the detail dialog when a row is clicked", async () => {
    const { hass, push } = makeHass((message) => {
      if (message.type === "ha_chore/get") {
        return {
          task: task({ task_id: "late", name: "拖地", days_until_due: -4, status: "overdue" }),
          stats: {
            total: 0,
            on_time_rate: null,
            avg_deviation: null,
            current_streak: 0,
            max_overdue: null,
            avg_interval: null,
            last_completed_at: null,
          },
          history: [],
          history_total: 0,
        };
      }
      return {};
    });
    const card = await fixture<HaChoreCard>(html`<ha-chore-card .hass=${hass}></ha-chore-card>`);
    card.setConfig({});
    await card.updateComplete;
    push(snapshot);
    await card.updateComplete;

    card.shadowRoot!.querySelector<HTMLElement>(".task-row .main")!.click();
    await card.updateComplete;
    const dialog = card.shadowRoot!.querySelector("ha-chore-detail-dialog") as any;
    expect(dialog.open).toBe(true);
    expect(dialog.taskId).toBe("late");
  });
});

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
  it("exposes the config element and a stub config", () => {
    expect(HaChoreCard.getConfigElement().tagName.toLowerCase()).toBe("ha-chore-card-editor");
    expect(HaChoreCard.getStubConfig()).toEqual({
      default_filter: "all",
      show_summary: true,
      compact: false,
    });
  });

  it("distinguishes an empty list from a filter with no matches", async () => {
    const { hass, push } = makeHass();
    const card = await fixture<HaChoreCard>(html`<ha-chore-card .hass=${hass}></ha-chore-card>`);
    card.setConfig({});
    await card.updateComplete;

    push({ server_date: "2026-12-01", tasks: [] });
    await card.updateComplete;
    expect(card.shadowRoot!.textContent).toContain("还没有任务");

    push({ server_date: "2026-12-01", tasks: [task({ task_id: "soon", days_until_due: 2 })] });
    await card.updateComplete;
    card.shadowRoot!.querySelector<HTMLButtonElement>('button[data-filter="overdue"]')!.click();
    await card.updateComplete;

    const text = card.shadowRoot!.textContent ?? "";
    expect(text).toContain("没有符合当前筛选的任务");
    expect(text).not.toContain("还没有任务");
  });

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

  it("refreshes an open detail when its snapshot version changes", async () => {
    let current = snapshot;
    const getCalls: any[] = [];
    const { hass, push } = makeHass((message) => {
      if (message.type === "ha_chore/get") {
        getCalls.push(message);
        const found = current.tasks.find((item) => item.task_id === message.task_id)!;
        return {
          task: found,
          stats: {
            total: 0,
            on_time_rate: null,
            avg_deviation: null,
            current_streak: 0,
            max_overdue: null,
            avg_interval: null,
            last_completed_at: found.last_completed_at,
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
    await new Promise((resolve) => setTimeout(resolve));
    const dialog = card.shadowRoot!.querySelector("ha-chore-detail-dialog") as any;
    expect(getCalls).toHaveLength(1);
    expect(dialog.shadowRoot!.textContent).toContain("2026-12-08");

    // 快照中到期日与最近完成时间变化后，已打开的详情应重新请求并更新。
    current = {
      ...snapshot,
      tasks: snapshot.tasks.map((item) =>
        item.task_id === "late"
          ? { ...item, due_date: "2026-12-10", last_completed_at: "2026-12-01" }
          : item,
      ),
    };
    push(current);
    await card.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));
    expect(getCalls).toHaveLength(2);
    expect(dialog.shadowRoot!.textContent).toContain("2026-12-10");

    // 相同版本再次推送（新对象、值不变）不得重复请求。
    push({ ...current, tasks: current.tasks.map((item) => ({ ...item })) });
    await card.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));
    expect(getCalls).toHaveLength(2);
  });

  it("places a compact add button in the card header and uses updated row styles", async () => {
    const { hass, push } = makeHass();
    const card = await fixture<HaChoreCard>(html`<ha-chore-card .hass=${hass}></ha-chore-card>`);
    card.setConfig({});
    await card.updateComplete;
    push(snapshot);
    await card.updateComplete;

    const addInHeader = card.shadowRoot!.querySelector(".header button.add");
    expect(addInHeader).not.toBeNull();

    const styles = HaChoreCard.styles.cssText;
    expect(styles).not.toContain("inset 3px 0 0");
    expect(styles).not.toContain("var(--success-color");
    expect(styles).toMatch(/\.complete\s*\{[^}]*color:\s*var\(--secondary-text-color/);
    expect(styles).toMatch(/\.add\s*\{[^}]*width:\s*28px/);
    expect(styles).toMatch(/\.header-main\s*\{[^}]*display:\s*flex/);
  });

  it("passes existing categories and tags from snapshot to the form dialog", async () => {
    const { hass, push } = makeHass();
    const card = await fixture<HaChoreCard>(html`<ha-chore-card .hass=${hass}></ha-chore-card>`);
    card.setConfig({});
    await card.updateComplete;
    push({
      server_date: "2026-12-01",
      tasks: [
        task({ task_id: "a", category: "清洁", tags: ["周末", "客厅"] }),
        task({ task_id: "b", category: "财务", tags: ["周末", "月度"] }),
      ],
    });
    await card.updateComplete;

    card.shadowRoot!.querySelector<HTMLButtonElement>(".header button.add")!.click();
    await card.updateComplete;

    const dialog = card.shadowRoot!.querySelector("ha-chore-form-dialog") as any;
    expect(dialog.open).toBe(true);
    expect(dialog.existingCategories).toEqual(["清洁", "财务"]);
    expect(dialog.existingTags).toEqual(["周末", "客厅", "月度"]);
  });
});

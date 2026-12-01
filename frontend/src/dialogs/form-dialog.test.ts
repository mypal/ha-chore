import { fixture, html } from "@open-wc/testing";
import { describe, expect, it, vi } from "vitest";
import type { HassLike, TaskSummary } from "../types";
// 副作用导入触发 @customElement 注册；仅类型使用会被 esbuild 消除导入。
import "./form-dialog";
import type { TaskFormDialog } from "./form-dialog";

function makeHass(handler: (message: any) => any = () => ({ task: {} })): HassLike {
  return {
    language: "zh-Hans",
    connection: {
      subscribeMessage: vi.fn().mockResolvedValue(() => {}),
      sendMessagePromise: vi.fn((message: any) => Promise.resolve(handler(message))),
    },
  } as unknown as HassLike;
}

function input(element: HTMLElement, selector: string): HTMLInputElement {
  return element.shadowRoot!.querySelector<HTMLInputElement>(selector)!;
}

function chipByText(element: HTMLElement, text: string): HTMLButtonElement {
  return [...element.shadowRoot!.querySelectorAll<HTMLButtonElement>("button.chip")].find(
    (button) => button.textContent!.trim() === text,
  )!;
}

// 手动控制 Promise 完成时机，用于模拟请求在途/晚到的场景。
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

function callsOf(hass: HassLike, type: string): any[][] {
  const mock = hass.connection.sendMessagePromise as unknown as {
    mock: { calls: any[][] };
  };
  return mock.mock.calls.filter((call) => call[0]?.type === type);
}

function monthlyTask(): TaskSummary {
  return {
    task_id: "t1",
    name: "还信用卡",
    icon: "mdi:credit-card",
    category: "财务",
    tags: ["月度"],
    due_date: "2027-01-05",
    days_until_due: 35,
    status: "ok",
    recurrence: { type: "fixed", preset: "monthly", day_of_month: 5 },
    recurrence_summary: "每月 5 号",
    last_completed_at: null,
    reminders: { before_days: [3], overdue_days: [1] },
  };
}

function weeklyTask(): TaskSummary {
  return {
    task_id: "t2",
    name: "倒垃圾",
    icon: "mdi:trash-can",
    category: null,
    tags: [],
    due_date: "2026-12-01",
    days_until_due: 0,
    status: "due_today",
    recurrence: { type: "fixed", preset: "weekly", weekdays: [1], start_date: "2026-12-01" },
    recurrence_summary: "每周一",
    last_completed_at: null,
    reminders: { before_days: null, overdue_days: null },
  };
}

describe("TaskFormDialog", () => {
  it("creates an after-completion task and suggests an icon", async () => {
    const created = {
      ...monthlyTask(),
      task_id: "new",
      name: "换滤芯",
      icon: "mdi:air-filter",
      recurrence: { type: "after_completion", interval_days: 10 },
    };
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/suggest_icon") return { icon: "mdi:air-filter" };
      if (message.type === "ha_chore/preview_schedule") return { next_due: "2026-12-11" };
      return { task: created };
    });

    const element = await fixture<TaskFormDialog>(html`
      <ha-chore-form-dialog .open=${true} .hass=${hass}></ha-chore-form-dialog>
    `);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));
    expect(element.shadowRoot!.textContent).toContain("2026-12-11");

    input(element, ".field-name").value = "换滤芯";
    input(element, ".field-name").dispatchEvent(new Event("input"));
    await element.updateComplete;
    input(element, ".field-name").dispatchEvent(new Event("blur"));
    await new Promise((resolve) => setTimeout(resolve));

    input(element, ".field-interval").value = "10";
    input(element, ".field-interval").dispatchEvent(new Event("input"));
    await element.updateComplete;

    const saved = vi.fn();
    element.addEventListener("saved", saved);
    element.shadowRoot!.querySelector<HTMLButtonElement>(".save")!.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(hass.connection.sendMessagePromise).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "ha_chore/create",
        name: "换滤芯",
        icon: "mdi:air-filter",
        recurrence: { type: "after_completion", interval_days: 10 },
        reminders: null,
      }),
    );
    expect(saved).toHaveBeenCalledOnce();
  });

  it("updates a fixed monthly task without touching an unchanged due date", async () => {
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/preview_schedule") return { next_due: "2027-01-05" };
      return { task: monthlyTask() };
    });
    const element = await fixture<TaskFormDialog>(html`
      <ha-chore-form-dialog .open=${true} .task=${monthlyTask()} .hass=${hass}>
      </ha-chore-form-dialog>
    `);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));

    // 先确认编辑时预填了后端返回的 5 号，避免“默认值恰好相同”造成假通过。
    expect(input(element, ".field-day").value).toBe("5");

    input(element, ".field-day").value = "10";
    input(element, ".field-day").dispatchEvent(new Event("input"));
    await element.updateComplete;

    element.shadowRoot!.querySelector<HTMLButtonElement>(".save")!.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(hass.connection.sendMessagePromise).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "ha_chore/update",
        task_id: "t1",
        recurrence: { type: "fixed", preset: "monthly", day_of_month: 10 },
      }),
    );
    // 未改动 due_date 时不应提交该字段。
    expect(callsOf(hass, "ha_chore/update")[0][0]).not.toHaveProperty("due_date");
  });

  it("submits ISO weekdays (1=Mon … 7=Sun) when creating a weekly task", async () => {
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/preview_schedule") return { next_due: "2026-12-02" };
      return { task: weeklyTask() };
    });
    const element = await fixture<TaskFormDialog>(html`
      <ha-chore-form-dialog .open=${true} .hass=${hass}></ha-chore-form-dialog>
    `);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));

    input(element, ".field-name").value = "拖地";
    input(element, ".field-name").dispatchEvent(new Event("input"));
    await element.updateComplete;

    chipByText(element, "固定日期").click();
    await element.updateComplete;
    chipByText(element, "每周").click();
    await element.updateComplete;

    // 默认即选中周一（ISO 1），再勾选周三（ISO 3）。
    expect(chipByText(element, "一").classList.contains("active")).toBe(true);
    expect(chipByText(element, "二").classList.contains("active")).toBe(false);
    chipByText(element, "三").click();
    await element.updateComplete;

    element.shadowRoot!.querySelector<HTMLButtonElement>(".save")!.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(hass.connection.sendMessagePromise).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "ha_chore/create",
        recurrence: expect.objectContaining({
          type: "fixed",
          preset: "weekly",
          weekdays: [1, 3],
        }),
      }),
    );
  });

  it("highlights the correct weekday chip when editing a weekly task", async () => {
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/preview_schedule") return { next_due: "2026-12-01" };
      return { task: weeklyTask() };
    });
    const element = await fixture<TaskFormDialog>(html`
      <ha-chore-form-dialog .open=${true} .task=${weeklyTask()} .hass=${hass}>
      </ha-chore-form-dialog>
    `);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));

    // weekdays:[1] 应高亮周一（标签“一”），其余未选。
    expect(chipByText(element, "一").classList.contains("active")).toBe(true);
    expect(chipByText(element, "二").classList.contains("active")).toBe(false);
    expect(chipByText(element, "日").classList.contains("active")).toBe(false);
  });

  it("keeps the newest preview when an older response arrives late", async () => {
    const first = deferred<{ next_due: string }>();
    let previewCount = 0;
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/preview_schedule") {
        previewCount += 1;
        return previewCount === 1 ? first.promise : { next_due: "2026-12-20" };
      }
      return { task: {} };
    });
    const element = await fixture<TaskFormDialog>(html`
      <ha-chore-form-dialog .open=${true} .hass=${hass}></ha-chore-form-dialog>
    `);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));

    // 修改草稿触发第二次预览（该响应先返回）。
    input(element, ".field-interval").value = "10";
    input(element, ".field-interval").dispatchEvent(new Event("input"));
    await new Promise((resolve) => setTimeout(resolve));
    expect(element.shadowRoot!.textContent).toContain("2026-12-20");

    // 旧请求（对应初始草稿）晚到，不应覆盖较新的预览。
    first.resolve({ next_due: "2026-12-01" });
    await new Promise((resolve) => setTimeout(resolve));
    expect(element.shadowRoot!.textContent).toContain("2026-12-20");
    expect(element.shadowRoot!.textContent).not.toContain("2026-12-01");
  });

  it("submits save only once for repeated clicks", async () => {
    const pending = deferred<{ task: TaskSummary }>();
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/preview_schedule") return { next_due: "2026-12-11" };
      if (message.type === "ha_chore/suggest_icon") return { icon: "mdi:air-filter" };
      return pending.promise;
    });
    const element = await fixture<TaskFormDialog>(html`
      <ha-chore-form-dialog .open=${true} .hass=${hass}></ha-chore-form-dialog>
    `);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));

    input(element, ".field-name").value = "换滤芯";
    input(element, ".field-name").dispatchEvent(new Event("input"));
    await element.updateComplete;

    const saved = vi.fn();
    element.addEventListener("saved", saved);
    const button = element.shadowRoot!.querySelector<HTMLButtonElement>(".save")!;
    button.click();
    button.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(callsOf(hass, "ha_chore/create")).toHaveLength(1);

    pending.resolve({ task: monthlyTask() });
    await new Promise((resolve) => setTimeout(resolve));
    expect(callsOf(hass, "ha_chore/create")).toHaveLength(1);
    expect(saved).toHaveBeenCalledOnce();
  });

  it("ignores close requests while a save is in flight", async () => {
    const pending = deferred<{ task: TaskSummary }>();
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/preview_schedule") return { next_due: "2026-12-11" };
      if (message.type === "ha_chore/suggest_icon") return { icon: "mdi:air-filter" };
      return pending.promise;
    });
    const element = await fixture<TaskFormDialog>(html`
      <ha-chore-form-dialog .open=${true} .hass=${hass}></ha-chore-form-dialog>
    `);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));

    input(element, ".field-name").value = "换滤芯";
    input(element, ".field-name").dispatchEvent(new Event("input"));
    await element.updateComplete;

    const saved = vi.fn();
    const closed = vi.fn();
    element.addEventListener("saved", saved);
    element.addEventListener("closed", closed);

    element.shadowRoot!.querySelector<HTMLButtonElement>(".save")!.click();
    // 提交尚未完成时点击取消与遮罩，不应关闭也不应派发 closed。
    element.shadowRoot!.querySelector<HTMLButtonElement>("footer button")!.click();
    element.shadowRoot!.querySelector<HTMLElement>(".overlay")!.click();
    await new Promise((resolve) => setTimeout(resolve));
    expect(closed).not.toHaveBeenCalled();
    expect(element.open).toBe(true);

    pending.resolve({ task: monthlyTask() });
    await new Promise((resolve) => setTimeout(resolve));
    expect(saved).toHaveBeenCalledOnce();
    expect(closed).toHaveBeenCalledOnce();
  });

  it("shows existing categories on focus and selects one on click", async () => {
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/preview_schedule") return { next_due: "2026-12-11" };
      return { task: monthlyTask() };
    });
    const element = await fixture<TaskFormDialog>(html`
      <ha-chore-form-dialog
        .open=${true}
        .hass=${hass}
        .existingCategories=${["清洁", "财务", "植物"]}
      ></ha-chore-form-dialog>
    `);
    await element.updateComplete;

    const categoryInput = input(element, ".field-category");
    expect(element.shadowRoot!.querySelector(".category-dropdown")).toBeNull();

    categoryInput.dispatchEvent(new FocusEvent("focus"));
    await element.updateComplete;

    const items = [...element.shadowRoot!.querySelectorAll<HTMLButtonElement>(".category-dropdown .dropdown-item")];
    expect(items.map((item) => item.textContent!.trim())).toEqual(["清洁", "财务", "植物"]);

    categoryInput.value = "财";
    categoryInput.dispatchEvent(new Event("input"));
    await element.updateComplete;

    const filtered = [...element.shadowRoot!.querySelectorAll<HTMLButtonElement>(".category-dropdown .dropdown-item")];
    expect(filtered.map((item) => item.textContent!.trim())).toEqual(["财务"]);

    filtered[0].click();
    await element.updateComplete;
    expect(categoryInput.value).toBe("财务");
    expect(element.shadowRoot!.querySelector(".category-dropdown")).toBeNull();
  });

  it("shows unselected existing tags on focus and adds clicked tags", async () => {
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/preview_schedule") return { next_due: "2026-12-11" };
      return { task: monthlyTask() };
    });
    const element = await fixture<TaskFormDialog>(html`
      <ha-chore-form-dialog
        .open=${true}
        .hass=${hass}
        .existingTags=${["周末", "客厅", "月度"]}
      ></ha-chore-form-dialog>
    `);
    await element.updateComplete;

    const tagInput = input(element, ".tag-input");
    tagInput.dispatchEvent(new FocusEvent("focus"));
    await element.updateComplete;

    const items = [...element.shadowRoot!.querySelectorAll<HTMLButtonElement>(".tags-dropdown .dropdown-item")];
    expect(items.map((item) => item.textContent!.trim())).toEqual(["周末", "客厅", "月度"]);

    items[0].click();
    await element.updateComplete;

    const remaining = [...element.shadowRoot!.querySelectorAll<HTMLButtonElement>(".tags-dropdown .dropdown-item")];
    expect(remaining.map((item) => item.textContent!.trim())).toEqual(["客厅", "月度"]);

    input(element, ".field-name").value = "擦窗";
    input(element, ".field-name").dispatchEvent(new Event("input"));
    await element.updateComplete;
    element.shadowRoot!.querySelector<HTMLButtonElement>(".save")!.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(hass.connection.sendMessagePromise).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "ha_chore/create",
        tags: ["周末"],
      }),
    );
  });

  it("closes category and tag dropdowns on Escape or blur", async () => {
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/preview_schedule") return { next_due: "2026-12-11" };
      return { task: monthlyTask() };
    });
    const element = await fixture<TaskFormDialog>(html`
      <ha-chore-form-dialog
        .open=${true}
        .hass=${hass}
        .existingCategories=${["清洁"]}
        .existingTags=${["周末"]}
      ></ha-chore-form-dialog>
    `);
    await element.updateComplete;

    const categoryInput = input(element, ".field-category");
    categoryInput.dispatchEvent(new FocusEvent("focus"));
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector(".category-dropdown")).not.toBeNull();

    categoryInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector(".category-dropdown")).toBeNull();

    const tagInput = input(element, ".tag-input");
    tagInput.dispatchEvent(new FocusEvent("focus"));
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector(".tags-dropdown")).not.toBeNull();

    tagInput.dispatchEvent(new FocusEvent("blur"));
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector(".tags-dropdown")).toBeNull();
  });
});

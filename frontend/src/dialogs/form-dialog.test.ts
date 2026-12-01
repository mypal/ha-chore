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

  it("updates a fixed monthly task", async () => {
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
  });
});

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

  it("ignores close requests while a completion is in flight", async () => {
    const pending = deferred<{ task: TaskSummary }>();
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/preview_complete") return { next_due: "2026-12-08" };
      return pending.promise;
    });
    const element = await fixture<CompleteDialog>(html`
      <ha-chore-complete-dialog .open=${true} .task=${task()} .hass=${hass}>
      </ha-chore-complete-dialog>
    `);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));

    const closed = vi.fn();
    element.addEventListener("closed", closed);
    element.shadowRoot!.querySelector<HTMLButtonElement>(".confirm")!.click();
    // 提交尚未完成时点击取消，不应关闭也不应派发 closed。
    element.shadowRoot!.querySelector<HTMLButtonElement>("footer button")!.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(closed).not.toHaveBeenCalled();
    expect(element.open).toBe(true);

    pending.resolve({ task: task() });
    await new Promise((resolve) => setTimeout(resolve));
    expect(closed).toHaveBeenCalledOnce();
  });

  it("submits completion only once for repeated clicks", async () => {
    const pending = deferred<{ task: TaskSummary }>();
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/preview_complete") return { next_due: "2026-12-08" };
      return pending.promise;
    });
    const element = await fixture<CompleteDialog>(html`
      <ha-chore-complete-dialog .open=${true} .task=${task()} .hass=${hass}>
      </ha-chore-complete-dialog>
    `);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));

    const button = element.shadowRoot!.querySelector<HTMLButtonElement>(".confirm")!;
    button.click();
    button.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(callsOf(hass, "ha_chore/complete")).toHaveLength(1);

    pending.resolve({ task: task() });
    await new Promise((resolve) => setTimeout(resolve));
    expect(callsOf(hass, "ha_chore/complete")).toHaveLength(1);
  });

  it("submits deletion only once for repeated clicks", async () => {
    const pending = deferred<{ deleted: string }>();
    const hass = makeHass(() => pending.promise);
    const element = await fixture<DeleteDialog>(html`
      <ha-chore-delete-dialog .open=${true} .task=${task()} .hass=${hass}>
      </ha-chore-delete-dialog>
    `);
    await element.updateComplete;

    const button = element.shadowRoot!.querySelector<HTMLButtonElement>(".danger")!;
    button.click();
    button.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(callsOf(hass, "ha_chore/delete")).toHaveLength(1);

    pending.resolve({ deleted: "t1" });
    await new Promise((resolve) => setTimeout(resolve));
    expect(callsOf(hass, "ha_chore/delete")).toHaveLength(1);
  });

  it("keeps the newest preview when an older response arrives late", async () => {
    const first = deferred<{ next_due: string }>();
    let previewCount = 0;
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/preview_complete") {
        previewCount += 1;
        return previewCount === 1 ? first.promise : { next_due: "2026-12-12" };
      }
      return { task: task() };
    });
    const element = await fixture<CompleteDialog>(html`
      <ha-chore-complete-dialog .open=${true} .task=${task()} .hass=${hass}>
      </ha-chore-complete-dialog>
    `);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));

    // 展开日期选择并改成更早的日期，触发第二次预览（该响应先返回）。
    element.shadowRoot!.querySelector<HTMLButtonElement>(".date-row button")!.click();
    await element.updateComplete;
    const input = element.shadowRoot!.querySelector<HTMLInputElement>('input[type="date"]')!;
    input.value = "2026-11-28";
    input.dispatchEvent(new Event("change"));
    await new Promise((resolve) => setTimeout(resolve));
    expect(element.shadowRoot!.textContent).toContain("完成后下次到期：2026-12-12");

    // 旧请求（对应初始日期）晚到，不应覆盖较新的预览。
    first.resolve({ next_due: "2026-12-08" });
    await new Promise((resolve) => setTimeout(resolve));
    expect(element.shadowRoot!.textContent).toContain("完成后下次到期：2026-12-12");
    expect(element.shadowRoot!.textContent).not.toContain("2026-12-08");
  });
});

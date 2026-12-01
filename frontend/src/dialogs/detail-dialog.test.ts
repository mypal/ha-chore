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

function otherTask(): TaskSummary {
  return { ...task(), task_id: "t2", name: "拖地", icon: "mdi:broom", category: null, tags: [] };
}

function otherDetail(): TaskDetail {
  return { ...detail(), task: otherTask(), history: [], history_total: 0 };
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
    const undoButton = element.shadowRoot!.querySelector<HTMLButtonElement>(".undo")!;
    // 同一次事件循环内连点两次，只应提交一次撤销。
    undoButton.click();
    undoButton.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(callsOf(hass, "ha_chore/undo_complete")).toHaveLength(1);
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

  it("ignores a stale response after taskId changes", async () => {
    const pending = deferred<TaskDetail>();
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/get" && message.task_id === "t1") return pending.promise;
      if (message.type === "ha_chore/get") return otherDetail();
      return { task: otherTask() };
    });
    const element = await fixture<DetailDialog>(html`
      <ha-chore-detail-dialog .open=${true} .taskId=${"t1"} .hass=${hass}>
      </ha-chore-detail-dialog>
    `);
    await new Promise((resolve) => setTimeout(resolve));

    // 旧请求仍在途时切换到 t2。
    element.taskId = "t2";
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));
    expect(element.shadowRoot!.textContent).toContain("拖地");

    // 旧响应晚到，不得覆盖新任务的详情。
    pending.resolve(detail());
    await new Promise((resolve) => setTimeout(resolve));
    expect(element.shadowRoot!.textContent).toContain("拖地");
    expect(element.shadowRoot!.textContent).not.toContain("换滤芯");

    // edit/delete 必须携带新任务。
    const edit = vi.fn();
    const remove = vi.fn();
    element.addEventListener("edit", edit);
    element.addEventListener("delete", remove);
    const buttons = element.shadowRoot!.querySelectorAll<HTMLButtonElement>("footer button");
    buttons[0].click();
    buttons[1].click();
    expect((edit.mock.calls[0][0] as CustomEvent<{ task: TaskSummary }>).detail.task.task_id).toBe("t2");
    expect((remove.mock.calls[0][0] as CustomEvent<{ task: TaskSummary }>).detail.task.task_id).toBe("t2");
  });

  it("sends one request for rapid load-more clicks and dedupes history", async () => {
    const second = {
      id: "h2",
      completed_at: "2026-10-05",
      logged_at: "2026-10-05T09:00:00+08:00",
      due_date_at_completion: "2026-10-05",
      deviation_days: 2,
      retroactive: false,
    };
    const pending = deferred<TaskDetail>();
    let pageRequests = 0;
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/get" && message.history_offset === 0) return detail();
      if (message.type === "ha_chore/get") {
        pageRequests += 1;
        return pending.promise;
      }
      return { task: task() };
    });
    const element = await fixture<DetailDialog>(html`
      <ha-chore-detail-dialog .open=${true} .taskId=${"t1"} .hass=${hass}>
      </ha-chore-detail-dialog>
    `);
    await new Promise((resolve) => setTimeout(resolve));

    const button = element.shadowRoot!.querySelector<HTMLButtonElement>(".load-more")!;
    button.click();
    button.click();
    await new Promise((resolve) => setTimeout(resolve));
    expect(pageRequests).toBe(1);

    // 第二页包含已有记录 h1，按 id 去重后不应重复。
    pending.resolve({ ...detail(), history: [second, detail().history[0]] });
    await new Promise((resolve) => setTimeout(resolve));
    expect(element.shadowRoot!.querySelectorAll(".timeline li")).toHaveLength(2);
  });

  it("waits for hass before loading when hass arrives later", async () => {
    const hass = makeHass((message) => {
      if (message.type === "ha_chore/get") return detail();
      return { task: task() };
    });
    const element = await fixture<DetailDialog>(html`
      <ha-chore-detail-dialog .open=${true} .taskId=${"t1"}></ha-chore-detail-dialog>
    `);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));
    expect(callsOf(hass, "ha_chore/get")).toHaveLength(0);
    expect(element.shadowRoot!.textContent ?? "").not.toContain("换滤芯");

    // hass 就绪后才发起加载。
    element.hass = hass;
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));
    expect(callsOf(hass, "ha_chore/get")).toHaveLength(1);
    expect(element.shadowRoot!.textContent).toContain("换滤芯");
  });
});

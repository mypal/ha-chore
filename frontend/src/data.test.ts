import { describe, expect, it } from "vitest";
import type { TaskSummary } from "./types";
import { collectFacets, filterTasks, sortTasks, summarize, summaryText } from "./data";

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

describe("data", () => {
  it("sorts overdue first, more overdue before less overdue", () => {
    const tasks = [
      task({ task_id: "a", days_until_due: 3 }),
      task({ task_id: "b", days_until_due: -1 }),
      task({ task_id: "c", days_until_due: -5 }),
      task({ task_id: "d", days_until_due: 0 }),
    ];
    expect(sortTasks(tasks).map((item) => item.task_id)).toEqual(["c", "b", "d", "a"]);
  });

  it("filters by status", () => {
    const tasks = [
      task({ task_id: "a", days_until_due: -2 }),
      task({ task_id: "b", days_until_due: 0 }),
      task({ task_id: "c", days_until_due: 3 }),
      task({ task_id: "d", days_until_due: 9 }),
    ];
    expect(filterTasks(tasks, "overdue").map((item) => item.task_id)).toEqual(["a"]);
    expect(filterTasks(tasks, "today").map((item) => item.task_id)).toEqual(["b"]);
    expect(filterTasks(tasks, "week").map((item) => item.task_id)).toEqual(["b", "c"]);
  });

  it("filters by category and tag", () => {
    const tasks = [
      task({ task_id: "a", category: "家务", tags: ["周末"] }),
      task({ task_id: "b", category: "财务", tags: [] }),
    ];
    expect(
      filterTasks(tasks, "all", { type: "category", value: "家务" }).map((item) => item.task_id),
    ).toEqual(["a"]);
    expect(
      filterTasks(tasks, "all", { type: "tag", value: "周末" }).map((item) => item.task_id),
    ).toEqual(["a"]);
  });

  it("summarizes and collects facets", () => {
    const tasks = [
      task({ task_id: "a", days_until_due: -2, category: "家务", tags: ["周末"] }),
      task({ task_id: "b", days_until_due: 0, category: "家务" }),
      task({ task_id: "c", days_until_due: 4, category: "财务", tags: ["月度"] }),
    ];
    expect(summarize(tasks)).toEqual({ overdue: 1, today: 1, week: 2 });
    expect(collectFacets(tasks)).toEqual([
      { type: "category", value: "家务" },
      { type: "tag", value: "周末" },
      { type: "category", value: "财务" },
      { type: "tag", value: "月度" },
    ]);
    expect(summaryText(tasks, "zh")).toBe("逾期 1 · 今日 1");
  });
});

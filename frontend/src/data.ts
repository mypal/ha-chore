import { t } from "./i18n";
import type { Filter, TaskSummary } from "./types";

export interface Facet {
  type: "category" | "tag";
  value: string;
}

// 逾期任务置顶：更逾期的更靠前；其余按到期天数升序，同值保持输入顺序（稳定）。
export function sortTasks(tasks: TaskSummary[]): TaskSummary[] {
  const creationOrder = new Map(tasks.map((task, index) => [task.task_id, index]));
  return [...tasks].sort((left, right) => {
    const leftOverdue = left.days_until_due < 0;
    const rightOverdue = right.days_until_due < 0;
    if (leftOverdue !== rightOverdue) return leftOverdue ? -1 : 1;
    const byDays = left.days_until_due - right.days_until_due;
    if (byDays !== 0) return byDays;
    return (creationOrder.get(left.task_id) ?? 0) - (creationOrder.get(right.task_id) ?? 0);
  });
}

// 按状态筛选，可选叠加分类或标签 facet。
export function filterTasks(
  tasks: TaskSummary[],
  filter: Filter,
  facet?: Facet,
): TaskSummary[] {
  return tasks.filter((task) => {
    if (facet?.type === "category" && task.category !== facet.value) return false;
    if (facet?.type === "tag" && !task.tags.includes(facet.value)) return false;
    switch (filter) {
      case "overdue":
        return task.days_until_due < 0;
      case "today":
        return task.days_until_due === 0;
      case "week":
        return task.days_until_due >= 0 && task.days_until_due <= 6;
      default:
        return true;
    }
  });
}

// 统计逾期、今日与 7 天内（0..6 天）的任务数量。
export function summarize(tasks: TaskSummary[]): {
  overdue: number;
  today: number;
  week: number;
} {
  return {
    overdue: tasks.filter((task) => task.days_until_due < 0).length,
    today: tasks.filter((task) => task.days_until_due === 0).length,
    week: tasks.filter(
      (task) => task.days_until_due >= 0 && task.days_until_due <= 6,
    ).length,
  };
}

// 按出现顺序收集分类与标签 facet，并去重。
export function collectFacets(tasks: TaskSummary[]): Facet[] {
  const seen = new Set<string>();
  const facets: Facet[] = [];
  for (const task of tasks) {
    if (task.category && !seen.has(`category:${task.category}`)) {
      seen.add(`category:${task.category}`);
      facets.push({ type: "category", value: task.category });
    }
    for (const tag of task.tags) {
      if (!seen.has(`tag:${tag}`)) {
        seen.add(`tag:${tag}`);
        facets.push({ type: "tag", value: tag });
      }
    }
  }
  return facets;
}

// 生成摘要文案：存在逾期时展示逾期与今日，否则展示今日与 7 天内。
export function summaryText(tasks: TaskSummary[], language: string): string {
  const counts = summarize(tasks);
  if (counts.overdue > 0) {
    return `${t(language, "overdue")} ${counts.overdue} · ${t(language, "today")} ${counts.today}`;
  }
  return `${t(language, "today")} ${counts.today} · ${t(language, "week")} ${counts.week}`;
}

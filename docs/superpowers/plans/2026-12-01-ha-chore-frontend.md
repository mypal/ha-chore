# 周期任务集成（ha_chore）卡片前端实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现 `ha-chore-card` 卡片与配套弹窗：紧凑任务列表、逾期高亮、完成/补录确认、详情统计与时间线、单页增删改表单、卡片配置编辑器，并把构建产物接入集成自动加载。

**Architecture:** 前端是独立的 Lit + TypeScript 工程，构建为单个 ES 模块输出到 `custom_components/ha_chore/www/ha-chore-card.js`。所有数据通过后端已实现的 WebSocket 命令读写；卡片订阅 `ha_chore/subscribe` 获得快照，弹窗按需调用 `ha_chore/get` 等命令。纯数据逻辑（排序、筛选、摘要）与 UI 组件分离，便于 Vitest 单测。

**Tech Stack:** Node 20、TypeScript 5、Lit 3、Vite 5、Vitest 2、`@open-wc/testing`、happy-dom。

## Global Constraints

- 卡片元素名：`ha-chore-card`；编辑器：`ha-chore-card-editor`。
- 构建输出固定为 `custom_components/ha_chore/www/ha-chore-card.js`，必须提交进仓库。
- 与后端的接口契约以 `docs/superpowers/specs/2026-12-01-ha-chore-design.md` 与后端计划为准；不改命令名与字段名。
- 所有日期使用 `YYYY-MM-DD` 字符串；前端只做展示和日期选择，不做周期计算（完成预览与表单排期预览分别走后端 `ha_chore/preview_complete`、`ha_chore/preview_schedule`）。
- 主题色、文字色、边框色使用 HA CSS 变量（`--card-background-color`、`--primary-color`、`--error-color`、`--secondary-text-color` 等）；弹窗遮罩与浅色状态底允许固定半透明色，自动适配明暗主题。
- 卡片宽度需在 300px 侧栏下可用；手机单列。
- 文案中文优先，英文翻译随 `hass.language` 切换；所有可见文案走 `t()`。
- 每个任务完成后提交；提交信息结尾附 `Co-Authored-By: Claude Code <noreply@anthropic.com>`。
- TDD：先写失败测试，再写最小实现，再跑测试与提交。

---

## 文件结构

| 文件 | 职责 |
|---|---|
| `frontend/package.json` / `package-lock.json` | 依赖与脚本 |
| `frontend/tsconfig.json` | TypeScript strict 配置 |
| `frontend/vite.config.ts` | 构建到集成 www 目录 + Vitest 配置 |
| `frontend/src/types.ts` | WS 与卡片共享类型 |
| `frontend/src/i18n.ts` | 中英文案与 `t()` |
| `frontend/src/ws.ts` | `ChoreApi` WebSocket 客户端 |
| `frontend/src/util.ts` | 日期、百分比等格式化 |
| `frontend/src/data.ts` | 排序、筛选、摘要、facet 收集 |
| `frontend/src/dialogs/complete-dialog.ts` | 完成确认与补录日期 |
| `frontend/src/dialogs/delete-dialog.ts` | 删除二次确认 |
| `frontend/src/dialogs/detail-dialog.ts` | 详情统计 + 时间线 + 撤销 |
| `frontend/src/dialogs/form-dialog.ts` | 新建/编辑单页表单 |
| `frontend/src/ha-chore-card.ts` | 主卡片 |
| `frontend/src/editor.ts` | 卡片配置编辑器 |
| `frontend/src/index.ts` | 元素注册与 customCards 注册 |
| `custom_components/ha_chore/www/ha-chore-card.js` | 构建产物 |
| `tests/test_frontend_asset.py` | 构建产物存在性校验 |
| `hacs.json` / `README.md` / `.github/workflows/ci.yml` | 分发与 CI |

---

### Task 1: 前端脚手架、类型、i18n 与 WS 客户端

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/tsconfig.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/src/types.ts`
- Create: `frontend/src/i18n.ts`
- Create: `frontend/src/ws.ts`
- Create: `frontend/src/index.ts`
- Test: `frontend/src/i18n.test.ts`
- Test: `frontend/src/ws.test.ts`

**Interfaces:**
- Consumes: 后端 WS 契约
- Produces:
  - 类型：`TaskSummary`、`Snapshot`、`Stats`、`HistoryEntry`、`TaskDetail`、`Recurrence`、`HassLike`、`CardConfig`、`Filter`
  - `t(language, key, vars)`、`statusText(days, language)`、`deviationText(days, language)`
  - `ChoreApi`：`subscribe`、`create`、`update`、`remove`、`complete`、`undoComplete`、`get`、`suggestIcon`、`previewComplete`、`previewSchedule`

- [ ] **Step 1: 写失败测试**

```ts
// frontend/src/i18n.test.ts
import { describe, expect, it } from "vitest";
import { deviationText, statusText, t } from "./i18n";

describe("i18n", () => {
  it("formats status text in Chinese and English", () => {
    expect(statusText(-3, "zh-Hans")).toBe("逾期 3 天");
    expect(statusText(0, "zh-Hans")).toBe("今天到期");
    expect(statusText(5, "zh-Hans")).toBe("还有 5 天");
    expect(statusText(2, "en")).toBe("2 days left");
  });

  it("formats deviation text", () => {
    expect(deviationText(-3, "zh")).toBe("提前 3 天");
    expect(deviationText(2, "zh")).toBe("逾期 2 天");
    expect(deviationText(0, "zh")).toBe("准时");
  });

  it("replaces placeholders and falls back to key", () => {
    expect(t("zh", "daysLeft", { n: 4 })).toBe("还有 4 天");
    expect(t("en", "missing.key")).toBe("missing.key");
  });
});
```

```ts
// frontend/src/ws.test.ts
import { describe, expect, it, vi } from "vitest";
import type { HassLike } from "./types";
import { ChoreApi } from "./ws";

function makeHass() {
  const unsubscribe = vi.fn();
  const subscribeMessage = vi.fn().mockResolvedValue(unsubscribe);
  const sendMessagePromise = vi.fn().mockResolvedValue({});
  const hass = {
    language: "zh-Hans",
    connection: { subscribeMessage, sendMessagePromise },
  } as unknown as HassLike;
  return { hass, unsubscribe, subscribeMessage, sendMessagePromise };
}

describe("ChoreApi", () => {
  it("subscribes to the snapshot stream", async () => {
    const { hass, unsubscribe, subscribeMessage } = makeHass();
    const api = new ChoreApi(hass);
    const callback = vi.fn();
    await expect(api.subscribe(callback)).resolves.toBe(unsubscribe);
    expect(subscribeMessage).toHaveBeenCalledWith(callback, { type: "ha_chore/subscribe" });
  });

  it("omits completed_at when not provided", async () => {
    const { hass, sendMessagePromise } = makeHass();
    const api = new ChoreApi(hass);
    await api.complete("t1");
    expect(sendMessagePromise).toHaveBeenCalledWith({
      type: "ha_chore/complete",
      task_id: "t1",
    });
    await api.complete("t1", "2026-12-01");
    expect(sendMessagePromise).toHaveBeenLastCalledWith({
      type: "ha_chore/complete",
      task_id: "t1",
      completed_at: "2026-12-01",
    });
  });

  it("passes history pagination", async () => {
    const { hass, sendMessagePromise } = makeHass();
    const api = new ChoreApi(hass);
    await api.get("t1", 20, 20);
    expect(sendMessagePromise).toHaveBeenCalledWith({
      type: "ha_chore/get",
      task_id: "t1",
      history_offset: 20,
      history_limit: 20,
    });
  });

  it("requests icon suggestions and completion previews", async () => {
    const { hass, sendMessagePromise } = makeHass();
    const api = new ChoreApi(hass);
    await api.suggestIcon("换滤芯");
    expect(sendMessagePromise).toHaveBeenCalledWith({
      type: "ha_chore/suggest_icon",
      name: "换滤芯",
    });
    await api.previewComplete("t1", "2026-12-05");
    expect(sendMessagePromise).toHaveBeenCalledWith({
      type: "ha_chore/preview_complete",
      task_id: "t1",
      completed_at: "2026-12-05",
    });
  });

  it("previews a draft schedule", async () => {
    const { hass, sendMessagePromise } = makeHass();
    const api = new ChoreApi(hass);
    const recurrence = { type: "fixed" as const, preset: "monthly" as const, day_of_month: 5 };
    await api.previewSchedule(recurrence);
    expect(sendMessagePromise).toHaveBeenCalledWith({
      type: "ha_chore/preview_schedule",
      recurrence,
    });
    await api.previewSchedule(recurrence, "2026-12-01");
    expect(sendMessagePromise).toHaveBeenLastCalledWith({
      type: "ha_chore/preview_schedule",
      recurrence,
      last_completed_at: "2026-12-01",
    });
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

Run:

```bash
cd frontend
npm install
npm test -- --run src/i18n.test.ts src/ws.test.ts
```

Expected: FAIL，`Cannot find module './i18n'`。

- [ ] **Step 3: 创建脚手架与源码**

```json
// frontend/package.json
{
  "name": "ha-chore-card",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "vite build",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "lit": "^3.2.0"
  },
  "devDependencies": {
    "@open-wc/testing": "^4.0.0",
    "@types/node": "^22.7.0",
    "happy-dom": "^15.11.0",
    "typescript": "^5.6.0",
    "vite": "^5.4.0",
    "vitest": "^2.1.0"
  }
}
```

```json
// frontend/tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "strict": true,
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["vitest/globals", "node"]
  },
  "include": ["src", "vite.config.ts"]
}
```

```ts
// frontend/vite.config.ts
/// <reference types="vitest" />
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  build: {
    lib: {
      entry: `${root}src/index.ts`,
      formats: ["es"],
      fileName: () => "ha-chore-card.js",
    },
    outDir: `${root}../custom_components/ha_chore/www`,
    emptyOutDir: false,
    target: "es2022",
    sourcemap: false,
  },
  test: {
    environment: "happy-dom",
    globals: true,
  },
});
```

```ts
// frontend/src/types.ts
export type TaskStatus = "ok" | "due_today" | "overdue";
export type Filter = "all" | "overdue" | "today" | "week";

export interface Recurrence {
  type: "after_completion" | "fixed";
  interval_days?: number;
  preset?: "every_n_days" | "weekly" | "monthly" | "yearly";
  start_date?: string;
  weekdays?: number[];
  day_of_month?: number;
  month?: number;
  day?: number;
  cron?: string;
}

export interface TaskSummary {
  task_id: string;
  name: string;
  icon: string;
  category: string | null;
  tags: string[];
  due_date: string;
  days_until_due: number;
  status: TaskStatus;
  recurrence: Recurrence;
  recurrence_summary: string;
  last_completed_at: string | null;
  reminders: { before_days: number[] | null; overdue_days: number[] | null };
}

export interface Snapshot {
  tasks: TaskSummary[];
  server_date: string;
}

export interface Stats {
  total: number;
  on_time_rate: number | null;
  avg_deviation: number | null;
  current_streak: number;
  max_overdue: number | null;
  avg_interval: number | null;
  last_completed_at: string | null;
}

export interface HistoryEntry {
  id: string;
  completed_at: string;
  logged_at: string;
  due_date_at_completion: string;
  deviation_days: number;
  retroactive: boolean;
}

export interface TaskDetail {
  task: TaskSummary;
  stats: Stats;
  history: HistoryEntry[];
  history_total: number;
}

export interface HassLike {
  language: string;
  connection: {
    subscribeMessage: <T>(
      callback: (message: T) => void,
      subscribeMessage: Record<string, unknown>,
    ) => Promise<() => void>;
    sendMessagePromise: <T = unknown>(
      message: Record<string, unknown>,
    ) => Promise<T>;
  };
}

export interface CardConfig {
  title?: string;
  default_filter?: Filter;
  show_summary?: boolean;
  compact?: boolean;
}
```

```ts
// frontend/src/i18n.ts
const ZH: Record<string, string> = {
  title: "周期任务",
  all: "全部",
  overdue: "逾期",
  today: "今日",
  week: "7 天内",
  addTask: "新建任务",
  noTasks: "还没有任务，点击 + 创建",
  complete: "完成",
  cancel: "取消",
  confirm: "确认完成",
  save: "保存",
  close: "关闭",
  daysLeft: "还有 {n} 天",
  dueToday: "今天到期",
  overdueDays: "逾期 {n} 天",
  nextDue: "下次到期",
  change: "更改",
  completedTitle: "完成「{name}」",
  previewNextDue: "完成后下次到期：{date}",
  previewPending: "完成后自动更新下次到期",
  statsCompleted: "已完成",
  statsOnTime: "按时率",
  statsAvgDeviation: "平均偏差",
  statsStreak: "连续按时",
  maxOverdue: "最长逾期",
  avgInterval: "平均间隔",
  lastCompleted: "最近完成",
  history: "最近完成",
  viewAll: "查看全部",
  edit: "编辑",
  delete: "删除",
  undo: "撤销",
  deleteTitle: "删除「{name}」？",
  deleteWarning: "该任务的完成历史与统计数据会一并删除，且无法恢复。",
  confirmDelete: "确认删除",
  nameLabel: "任务名称",
  iconLabel: "图标",
  categoryLabel: "分类",
  tagsLabel: "标签",
  recurrenceLabel: "周期",
  remindersLabel: "提醒",
  afterCompletion: "按完成时间循环",
  fixedDate: "固定日期",
  intervalDays: "每 {n} 天",
  lastCompletedLabel: "上次完成日期",
  dueDateLabel: "下次到期日",
  everyNDays: "每 N 天",
  weekly: "每周",
  monthly: "每月",
  yearly: "每年",
  cron: "高级 cron",
  inheritReminders: "使用全局默认提醒",
  beforeDays: "提前 {n} 天",
  overdueDaysLabel: "逾期 {n} 天",
  addReminder: "添加提醒",
  errorName: "任务名称不能为空",
  errorInterval: "周期天数必须大于 0",
  errorCron: "cron 必须是 5 段表达式",
  errorWeekday: "至少选择一个星期",
  errorYearly: "请填写合法的月份和日期",
  loading: "加载中…",
  retry: "重试",
  emptyHistory: "还没有完成记录",
  onTime: "准时",
  earlyDays: "提前 {n} 天",
  lateDays: "逾期 {n} 天",
  cardTitle: "周期任务",
  cardDescription: "记录与展示周期性任务",
  configTitle: "标题",
  configFilter: "默认筛选",
  configSummary: "显示摘要",
  configCompact: "紧凑模式",
  completedToast: "任务已完成",
  deletedToast: "任务已删除",
  savedToast: "任务已保存",
  undoneToast: "已撤销最近一次完成",
};

const EN: Record<string, string> = {
  title: "Chores",
  all: "All",
  overdue: "Overdue",
  today: "Today",
  week: "Next 7 days",
  addTask: "New chore",
  noTasks: "No chores yet. Tap + to create one.",
  complete: "Complete",
  cancel: "Cancel",
  confirm: "Complete",
  save: "Save",
  close: "Close",
  daysLeft: "{n} days left",
  dueToday: "Due today",
  overdueDays: "{n} days overdue",
  nextDue: "Next due",
  change: "Change",
  completedTitle: "Complete “{name}”",
  previewNextDue: "Next due after completion: {date}",
  previewPending: "Next due updates automatically after completion",
  statsCompleted: "Completed",
  statsOnTime: "On time",
  statsAvgDeviation: "Avg deviation",
  statsStreak: "Streak",
  maxOverdue: "Max overdue",
  avgInterval: "Avg interval",
  lastCompleted: "Last completed",
  history: "Recent completions",
  viewAll: "View all",
  edit: "Edit",
  delete: "Delete",
  undo: "Undo",
  deleteTitle: "Delete “{name}”?",
  deleteWarning: "Completion history and statistics will be deleted permanently.",
  confirmDelete: "Delete",
  nameLabel: "Name",
  iconLabel: "Icon",
  categoryLabel: "Category",
  tagsLabel: "Tags",
  recurrenceLabel: "Schedule",
  remindersLabel: "Reminders",
  afterCompletion: "After completion",
  fixedDate: "Fixed schedule",
  intervalDays: "Every {n} days",
  lastCompletedLabel: "Last completed",
  dueDateLabel: "Next due date",
  everyNDays: "Every N days",
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
  cron: "Advanced cron",
  inheritReminders: "Use global default reminders",
  beforeDays: "{n} days before",
  overdueDaysLabel: "{n} days overdue",
  addReminder: "Add reminder",
  errorName: "Name is required",
  errorInterval: "Interval must be greater than 0",
  errorCron: "Cron must have 5 fields",
  errorWeekday: "Select at least one weekday",
  errorYearly: "Enter a valid month and day",
  loading: "Loading…",
  retry: "Retry",
  emptyHistory: "No completions yet",
  onTime: "On time",
  earlyDays: "{n} days early",
  lateDays: "{n} days late",
  cardTitle: "Chores",
  cardDescription: "Track recurring chores",
  configTitle: "Title",
  configFilter: "Default filter",
  configSummary: "Show summary",
  configCompact: "Compact mode",
  completedToast: "Chore completed",
  deletedToast: "Chore deleted",
  savedToast: "Chore saved",
  undoneToast: "Latest completion undone",
};

const DICTS: Record<string, Record<string, string>> = { zh: ZH, en: EN };

export function normalizeLang(language: string | undefined): "zh" | "en" {
  return language?.toLowerCase().startsWith("zh") ? "zh" : "en";
}

export function t(
  language: string | undefined,
  key: string,
  vars: Record<string, string | number> = {},
): string {
  const dict = DICTS[normalizeLang(language)];
  const template = dict[key] ?? ZH[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    vars[name] === undefined ? `{${name}}` : String(vars[name]),
  );
}

export function statusText(days: number, language: string | undefined): string {
  if (days < 0) return t(language, "overdueDays", { n: -days });
  if (days === 0) return t(language, "dueToday");
  return t(language, "daysLeft", { n: days });
}

export function deviationText(days: number, language: string | undefined): string {
  if (days < 0) return t(language, "earlyDays", { n: -days });
  if (days > 0) return t(language, "lateDays", { n: days });
  return t(language, "onTime");
}
```

```ts
// frontend/src/ws.ts
import type {
  HassLike,
  Recurrence,
  Snapshot,
  TaskDetail,
  TaskSummary,
} from "./types";

export class ChoreApi {
  constructor(private readonly hass: HassLike) {}

  subscribe(callback: (snapshot: Snapshot) => void): Promise<() => void> {
    return this.hass.connection.subscribeMessage(callback, {
      type: "ha_chore/subscribe",
    });
  }

  create(data: Record<string, unknown>): Promise<{ task: TaskSummary }> {
    return this.hass.connection.sendMessagePromise({ type: "ha_chore/create", ...data });
  }

  update(
    taskId: string,
    data: Record<string, unknown>,
  ): Promise<{ task: TaskSummary }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/update",
      task_id: taskId,
      ...data,
    });
  }

  remove(taskId: string): Promise<{ deleted: string }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/delete",
      task_id: taskId,
    });
  }

  complete(
    taskId: string,
    completedAt?: string,
  ): Promise<{ task: TaskSummary }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/complete",
      task_id: taskId,
      ...(completedAt ? { completed_at: completedAt } : {}),
    });
  }

  undoComplete(taskId: string): Promise<{ task: TaskSummary }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/undo_complete",
      task_id: taskId,
    });
  }

  get(taskId: string, offset = 0, limit = 20): Promise<TaskDetail> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/get",
      task_id: taskId,
      history_offset: offset,
      history_limit: limit,
    });
  }

  suggestIcon(name: string): Promise<{ icon: string }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/suggest_icon",
      name,
    });
  }

  previewComplete(
    taskId: string,
    completedAt: string,
  ): Promise<{ next_due: string }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/preview_complete",
      task_id: taskId,
      completed_at: completedAt,
    });
  }

  previewSchedule(
    recurrence: Recurrence,
    lastCompletedAt?: string,
  ): Promise<{ next_due: string }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/preview_schedule",
      recurrence,
      ...(lastCompletedAt ? { last_completed_at: lastCompletedAt } : {}),
    });
  }
}
```

```ts
// frontend/src/index.ts
export * from "./types";
export * from "./i18n";
export * from "./ws";
```

- [ ] **Step 4: 运行测试与类型检查确认通过**

Run:

```bash
cd frontend
npm test -- --run src/i18n.test.ts src/ws.test.ts
npm run typecheck
```

Expected: 测试 `8 passed`，类型检查通过。

- [ ] **Step 5: 提交**

```bash
git add frontend/package.json frontend/package-lock.json frontend/tsconfig.json \
  frontend/vite.config.ts frontend/src
git commit -m "feat: 初始化卡片前端与 WS 客户端

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 2: 数据层（排序、筛选、摘要、facet）

**Files:**
- Create: `frontend/src/util.ts`
- Create: `frontend/src/data.ts`
- Test: `frontend/src/util.test.ts`
- Test: `frontend/src/data.test.ts`

**Interfaces:**
- Consumes: `TaskSummary`、`Filter`、`t`
- Produces:
  - `todayIso(now?) -> string`、`formatPercent(rate) -> string`
  - `sortTasks(tasks) -> TaskSummary[]`
  - `filterTasks(tasks, filter, facet?) -> TaskSummary[]`
  - `summarize(tasks) -> { overdue, today, week }`
  - `collectFacets(tasks) -> Facet[]`
  - `summaryText(tasks, language) -> string`

- [ ] **Step 1: 写失败测试**

```ts
// frontend/src/util.test.ts
import { describe, expect, it } from "vitest";
import { formatPercent, todayIso } from "./util";

describe("util", () => {
  it("formats local date", () => {
    expect(todayIso(new Date("2026-12-01T23:30:00+08:00"))).toBe("2026-12-01");
  });

  it("formats percentages", () => {
    expect(formatPercent(0.833)).toBe("83%");
    expect(formatPercent(1)).toBe("100%");
    expect(formatPercent(null)).toBe("—");
  });
});
```

```ts
// frontend/src/data.test.ts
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
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- --run src/util.test.ts src/data.test.ts`

Expected: FAIL，`Cannot find module './util'`。

- [ ] **Step 3: 实现 util.ts 与 data.ts**

```ts
// frontend/src/util.ts
export function todayIso(now: Date = new Date()): string {
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function formatPercent(rate: number | null): string {
  if (rate === null || Number.isNaN(rate)) return "—";
  return `${Math.round(rate * 100)}%`;
}
```

```ts
// frontend/src/data.ts
import { t } from "./i18n";
import type { Filter, TaskSummary } from "./types";

export interface Facet {
  type: "category" | "tag";
  value: string;
}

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

export function summaryText(tasks: TaskSummary[], language: string): string {
  const counts = summarize(tasks);
  if (counts.overdue > 0) {
    return `${t(language, "overdue")} ${counts.overdue} · ${t(language, "today")} ${counts.today}`;
  }
  return `${t(language, "today")} ${counts.today} · ${t(language, "week")} ${counts.week}`;
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `npm test -- --run src/util.test.ts src/data.test.ts`

Expected: `6 passed`。

- [ ] **Step 5: 提交**

```bash
git add frontend/src/util.ts frontend/src/data.ts frontend/src/util.test.ts frontend/src/data.test.ts
git commit -m "feat: 添加卡片排序筛选与摘要

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 3: 完成确认与删除确认弹窗

**Files:**
- Create: `frontend/src/dialogs/complete-dialog.ts`
- Create: `frontend/src/dialogs/delete-dialog.ts`
- Test: `frontend/src/dialogs/confirm-dialogs.test.ts`

**Interfaces:**
- Consumes: `ChoreApi`、`TaskSummary`、`HassLike`、`t`、`todayIso`
- Produces:
  - `ha-chore-complete-dialog`：属性 `open`、`task`、`hass`；事件 `completed`、`closed`
  - `ha-chore-delete-dialog`：属性 `open`、`task`、`hass`；事件 `deleted`、`closed`

- [ ] **Step 1: 写失败测试**

```ts
// frontend/src/dialogs/confirm-dialogs.test.ts
import { fixture, html } from "@open-wc/testing";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HassLike, TaskSummary } from "../types";
import { CompleteDialog } from "./complete-dialog";
import { DeleteDialog } from "./delete-dialog";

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

afterEach(() => {
  document.body.innerHTML = "";
});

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
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- --run src/dialogs/confirm-dialogs.test.ts`

Expected: FAIL，`Cannot find module './complete-dialog'`。

- [ ] **Step 3: 实现两个弹窗**

```ts
// frontend/src/dialogs/complete-dialog.ts
import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { statusText, t } from "../i18n";
import type { HassLike, TaskSummary } from "../types";
import { todayIso } from "../util";
import { ChoreApi } from "../ws";

@customElement("ha-chore-complete-dialog")
export class CompleteDialog extends LitElement {
  @property({ type: Boolean }) open = false;
  @property({ attribute: false }) task?: TaskSummary;
  @property({ attribute: false }) hass?: HassLike;

  @state() private _date = todayIso();
  @state() private _showDate = false;
  @state() private _nextDue = "";
  @state() private _busy = false;
  @state() private _error = "";

  private _api?: ChoreApi;

  static styles = css`
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 20;
    }
    .dialog {
      width: min(380px, 100%);
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
      border-radius: var(--ha-card-border-radius, 16px);
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.35);
      overflow: hidden;
    }
    header {
      display: flex;
      align-items: center;
      padding: 16px 18px;
      font-weight: 600;
      font-size: 15px;
    }
    header button {
      margin-left: auto;
      background: none;
      border: none;
      color: var(--secondary-text-color);
      font-size: 16px;
      cursor: pointer;
    }
    .body { padding: 0 18px 16px; }
    .task {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px;
      border-radius: 10px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
      margin-bottom: 12px;
    }
    .icon {
      width: 38px;
      height: 38px;
      border-radius: 11px;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .name { font-weight: 600; font-size: 13px; }
    .status { font-size: 11px; color: var(--secondary-text-color); margin-top: 2px; }
    .status.overdue { color: var(--error-color); }
    .date-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 9px 10px;
      border-radius: 10px;
      border: 1px solid var(--divider-color);
      margin-bottom: 8px;
      font-size: 12px;
    }
    .date-row .grow { flex: 1; }
    .date-row button {
      background: none;
      border: none;
      color: var(--primary-color);
      cursor: pointer;
      font-size: 12px;
    }
    input[type="date"] {
      width: 100%;
      padding: 9px 10px;
      border-radius: 10px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      margin-bottom: 8px;
      box-sizing: border-box;
    }
    .preview {
      padding: 9px 10px;
      border-radius: 10px;
      background: rgba(46, 160, 67, 0.12);
      color: var(--success-color, #1a7f37);
      font-size: 11px;
    }
    .error { color: var(--error-color); font-size: 11px; margin-top: 8px; }
    footer {
      display: flex;
      gap: 8px;
      padding: 12px 18px;
      border-top: 1px solid var(--divider-color);
    }
    footer button {
      flex: 1;
      padding: 9px;
      border-radius: 9px;
      border: none;
      cursor: pointer;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: var(--primary-text-color);
      font-size: 12px;
    }
    footer .confirm {
      background: var(--success-color, #2ea043);
      color: #fff;
      font-weight: 600;
    }
    footer button:disabled { opacity: 0.6; cursor: default; }
  `;

  protected updated(changed: PropertyValues<this>): void {
    if (changed.has("open") && this.open) {
      this._date = todayIso();
      this._showDate = false;
      this._nextDue = "";
      this._error = "";
      this._busy = false;
      void this._preview();
    }
  }

  private _apiInstance(): ChoreApi | undefined {
    if (!this._api && this.hass) this._api = new ChoreApi(this.hass);
    return this._api;
  }

  private async _preview(): Promise<void> {
    if (!this.task) return;
    try {
      const result = await this._apiInstance()!.previewComplete(this.task.task_id, this._date);
      this._nextDue = result.next_due;
    } catch {
      this._nextDue = "";
    }
  }

  private async _confirm(): Promise<void> {
    if (!this.task) return;
    this._busy = true;
    this._error = "";
    try {
      const result = await this._apiInstance()!.complete(this.task.task_id, this._date);
      this.dispatchEvent(new CustomEvent("completed", { detail: { task: result.task } }));
      this._close();
    } catch (err) {
      this._error = String(err);
    } finally {
      this._busy = false;
    }
  }

  private _close(): void {
    this.dispatchEvent(new CustomEvent("closed"));
  }

  private async _onDateChanged(event: Event): Promise<void> {
    this._date = (event.target as HTMLInputElement).value;
    await this._preview();
  }

  render() {
    if (!this.open || !this.task) return nothing;
    const language = this.hass?.language;
    return html`
      <div class="overlay" @click=${(event: Event) => event.target === event.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          <header>
            <span>${t(language, "completedTitle", { name: this.task.name })}</span>
            <button aria-label=${t(language, "close")} @click=${this._close}>✕</button>
          </header>
          <div class="body">
            <div class="task">
              <div class="icon"><ha-icon .icon=${this.task.icon}></ha-icon></div>
              <div>
                <div class="name">${this.task.name}</div>
                <div class="status ${this.task.days_until_due < 0 ? "overdue" : ""}">
                  ${statusText(this.task.days_until_due, language)}
                </div>
              </div>
            </div>
            <div class="date-row">
              <span>${t(language, "lastCompletedLabel")}</span>
              <span class="grow">${this._date}</span>
              <button @click=${() => (this._showDate = !this._showDate)}>
                ${t(language, "change")}
              </button>
            </div>
            ${this._showDate
              ? html`<input type="date" max=${todayIso()} .value=${this._date} @change=${this._onDateChanged} />`
              : nothing}
            <div class="preview">
              ${this._nextDue
                ? t(language, "previewNextDue", { date: this._nextDue })
                : t(language, "previewPending")}
            </div>
            ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
          </div>
          <footer>
            <button @click=${this._close}>${t(language, "cancel")}</button>
            <button class="confirm" ?disabled=${this._busy} @click=${this._confirm}>
              ${t(language, "confirm")}
            </button>
          </footer>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-chore-complete-dialog": CompleteDialog;
  }
}
```

```ts
// frontend/src/dialogs/delete-dialog.ts
import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { t } from "../i18n";
import type { HassLike, TaskSummary } from "../types";
import { ChoreApi } from "../ws";

@customElement("ha-chore-delete-dialog")
export class DeleteDialog extends LitElement {
  @property({ type: Boolean }) open = false;
  @property({ attribute: false }) task?: TaskSummary;
  @property({ attribute: false }) hass?: HassLike;

  @state() private _busy = false;
  @state() private _error = "";

  private _api?: ChoreApi;

  static styles = css`
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 20;
    }
    .dialog {
      width: min(380px, 100%);
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
      border-radius: var(--ha-card-border-radius, 16px);
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.35);
      overflow: hidden;
    }
    header { padding: 16px 18px 8px; font-weight: 600; font-size: 15px; }
    .warning {
      margin: 0 18px 16px;
      padding: 10px 12px;
      border-radius: 10px;
      background: rgba(229, 72, 77, 0.12);
      color: var(--error-color);
      font-size: 11px;
      line-height: 1.55;
    }
    .error { color: var(--error-color); font-size: 11px; margin: 0 18px 12px; }
    footer {
      display: flex;
      gap: 8px;
      padding: 12px 18px;
      border-top: 1px solid var(--divider-color);
    }
    footer button {
      flex: 1;
      padding: 9px;
      border-radius: 9px;
      border: none;
      cursor: pointer;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: var(--primary-text-color);
      font-size: 12px;
    }
    footer .danger {
      background: var(--error-color, #c62828);
      color: #fff;
      font-weight: 600;
    }
    footer button:disabled { opacity: 0.6; cursor: default; }
  `;

  protected updated(changed: PropertyValues<this>): void {
    if (changed.has("open") && this.open) {
      this._busy = false;
      this._error = "";
    }
  }

  private _apiInstance(): ChoreApi | undefined {
    if (!this._api && this.hass) this._api = new ChoreApi(this.hass);
    return this._api;
  }

  private async _confirm(): Promise<void> {
    if (!this.task) return;
    this._busy = true;
    this._error = "";
    try {
      await this._apiInstance()!.remove(this.task.task_id);
      this.dispatchEvent(new CustomEvent("deleted", { detail: { task: this.task } }));
      this._close();
    } catch (err) {
      this._error = String(err);
    } finally {
      this._busy = false;
    }
  }

  private _close(): void {
    this.dispatchEvent(new CustomEvent("closed"));
  }

  render() {
    if (!this.open || !this.task) return nothing;
    const language = this.hass?.language;
    return html`
      <div class="overlay" @click=${(event: Event) => event.target === event.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          <header>${t(language, "deleteTitle", { name: this.task.name })}</header>
          <div class="warning">${t(language, "deleteWarning")}</div>
          ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
          <footer>
            <button @click=${this._close}>${t(language, "cancel")}</button>
            <button class="danger" ?disabled=${this._busy} @click=${this._confirm}>
              ${t(language, "confirmDelete")}
            </button>
          </footer>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-chore-delete-dialog": DeleteDialog;
  }
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `npm test -- --run src/dialogs/confirm-dialogs.test.ts`

Expected: `2 passed`。

- [ ] **Step 5: 提交**

```bash
git add frontend/src/dialogs/complete-dialog.ts frontend/src/dialogs/delete-dialog.ts \
  frontend/src/dialogs/confirm-dialogs.test.ts
git commit -m "feat: 添加完成与删除确认弹窗

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

### Task 4: 任务详情弹窗（指标 + 时间线 + 撤销）

**Files:**
- Modify: `frontend/src/i18n.ts`（追加 3 个文案键）
- Create: `frontend/src/dialogs/detail-dialog.ts`
- Test: `frontend/src/dialogs/detail-dialog.test.ts`

**Interfaces:**
- Consumes: `ChoreApi.get`、`ChoreApi.undoComplete`、`TaskDetail`、`Stats`、`HistoryEntry`、`deviationText`、`formatPercent`
- Produces:
  - 元素 `ha-chore-detail-dialog`：属性 `open`、`taskId`、`hass`
  - 事件 `closed`、`edit`（detail: `{task}`）、`delete`（detail: `{task}`）、`changed`（撤销后）

- [ ] **Step 1: 扩展 i18n**

在两个词典的 `configCompact` 行后各插入三行：

```ts
// frontend/src/i18n.ts —— 中文词典
  configCompact: "紧凑模式",
  retroactive: "补录",
  dueAtCompletion: "原定 {date}",
  loadMore: "加载更多",
  historyCount: "共 {n} 条记录",
```

```ts
// frontend/src/i18n.ts —— 英文词典
  configCompact: "Compact mode",
  retroactive: "Backfilled",
  dueAtCompletion: "Due {date}",
  loadMore: "Load more",
  historyCount: "{n} records",
```

- [ ] **Step 2: 写失败测试**

```ts
// frontend/src/dialogs/detail-dialog.test.ts
import { fixture, html } from "@open-wc/testing";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HassLike, TaskDetail, TaskSummary } from "../types";
import { DetailDialog } from "./detail-dialog";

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

afterEach(() => {
  document.body.innerHTML = "";
});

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
});
```

- [ ] **Step 3: 运行测试确认失败**

Run: `npm test -- --run src/dialogs/detail-dialog.test.ts`

Expected: FAIL，`Cannot find module './detail-dialog'`。

- [ ] **Step 4: 实现详情弹窗**

```ts
// frontend/src/dialogs/detail-dialog.ts
import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { deviationText, statusText, t } from "../i18n";
import type { HassLike, TaskDetail } from "../types";
import { formatPercent } from "../util";
import { ChoreApi } from "../ws";

const INITIAL_SIZE = 5;
const PAGE_SIZE = 20;

@customElement("ha-chore-detail-dialog")
export class DetailDialog extends LitElement {
  @property({ type: Boolean }) open = false;
  @property({ attribute: false }) taskId?: string;
  @property({ attribute: false }) hass?: HassLike;

  @state() private _detail?: TaskDetail;
  @state() private _loading = false;
  @state() private _error = "";
  @state() private _busy = false;

  private _api?: ChoreApi;

  static styles = css`
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 20;
    }
    .dialog {
      width: min(440px, 100%);
      max-height: 86vh;
      overflow: auto;
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
      border-radius: var(--ha-card-border-radius, 16px);
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.35);
    }
    header {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 16px 18px 12px;
    }
    header .icon {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    header .name { font-weight: 600; font-size: 15px; }
    header .meta { font-size: 11px; color: var(--secondary-text-color); margin-top: 2px; }
    header button {
      margin-left: auto;
      background: none;
      border: none;
      color: var(--secondary-text-color);
      font-size: 16px;
      cursor: pointer;
    }
    .content { padding: 0 18px 16px; }
    .next {
      display: flex;
      justify-content: space-between;
      padding: 9px 11px;
      border-radius: 10px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
      font-size: 12px;
      margin-bottom: 14px;
    }
    .metrics {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin-bottom: 8px;
    }
    .secondary {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      font-size: 10px;
      color: var(--secondary-text-color);
      margin-bottom: 16px;
    }
    .secondary strong { color: var(--primary-text-color); font-weight: 600; }
    .metric {
      padding: 10px;
      border-radius: 10px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
      text-align: center;
    }
    .metric .value { display: block; font-size: 16px; font-weight: 600; }
    .metric .label { display: block; font-size: 10px; color: var(--secondary-text-color); margin-top: 2px; }
    .section-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .section-title span { font-weight: 400; color: var(--secondary-text-color); font-size: 10px; }
    .timeline { list-style: none; margin: 0; padding: 0; }
    .timeline li {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px 10px;
      padding: 8px 0;
      border-bottom: 1px dashed var(--divider-color);
      font-size: 12px;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--success-color, #2ea043);
      flex-shrink: 0;
    }
    .dot.late { background: var(--error-color, #c62828); }
    .history-main { display: flex; flex-direction: column; gap: 1px; flex: 1; min-width: 0; }
    .timeline .date { font-weight: 500; }
    .timeline .deviation { color: var(--secondary-text-color); font-size: 11px; }
    .timeline .due { color: var(--secondary-text-color); font-size: 10px; }
    .timeline .undo {
      background: none;
      border: 1px solid var(--divider-color);
      border-radius: 7px;
      color: var(--primary-color);
      font-size: 10px;
      padding: 3px 6px;
      cursor: pointer;
      flex-shrink: 0;
    }
    .badge {
      margin-left: auto;
      padding: 2px 6px;
      border-radius: 999px;
      background: rgba(127, 127, 127, 0.16);
      color: var(--secondary-text-color);
      font-size: 10px;
    }
    .empty { color: var(--secondary-text-color); font-size: 12px; padding: 12px 0; }
    .load-more {
      width: 100%;
      margin-top: 8px;
      padding: 8px;
      border-radius: 9px;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--primary-color);
      font-size: 11px;
      cursor: pointer;
    }
    .error { color: var(--error-color); font-size: 11px; margin: 8px 0; }
    footer {
      display: flex;
      gap: 8px;
      padding: 12px 18px;
      border-top: 1px solid var(--divider-color);
      position: sticky;
      bottom: 0;
      background: var(--card-background-color, #fff);
    }
    footer button {
      flex: 1;
      padding: 9px;
      border-radius: 9px;
      border: none;
      cursor: pointer;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: var(--primary-text-color);
      font-size: 12px;
    }
    footer .danger { color: var(--error-color); }
    footer button:disabled { opacity: 0.6; cursor: default; }
  `;

  protected updated(changed: PropertyValues<this>): void {
    if (this.open && (changed.has("open") || changed.has("taskId"))) {
      this._detail = undefined;
      void this._load(0, false, INITIAL_SIZE);
    }
  }

  private _apiInstance(): ChoreApi | undefined {
    if (!this._api && this.hass) this._api = new ChoreApi(this.hass);
    return this._api;
  }

  private async _load(offset: number, append: boolean, limit = PAGE_SIZE): Promise<void> {
    if (!this.taskId) return;
    this._loading = !append;
    this._error = "";
    try {
      const detail = await this._apiInstance()!.get(this.taskId, offset, limit);
      if (append && this._detail) {
        this._detail = {
          ...detail,
          history: [...this._detail.history, ...detail.history],
        };
      } else {
        this._detail = detail;
      }
    } catch (err) {
      this._error = String(err);
    } finally {
      this._loading = false;
    }
  }

  private async _undo(): Promise<void> {
    if (!this.taskId) return;
    this._busy = true;
    this._error = "";
    try {
      await this._apiInstance()!.undoComplete(this.taskId);
      this.dispatchEvent(new CustomEvent("changed"));
      await this._load(0, false, INITIAL_SIZE);
    } catch (err) {
      this._error = String(err);
    } finally {
      this._busy = false;
    }
  }

  private _close(): void {
    this.dispatchEvent(new CustomEvent("closed"));
  }

  private _emitEdit(): void {
    if (this._detail) {
      this.dispatchEvent(new CustomEvent("edit", { detail: { task: this._detail.task } }));
    }
  }

  private _emitDelete(): void {
    if (this._detail) {
      this.dispatchEvent(new CustomEvent("delete", { detail: { task: this._detail.task } }));
    }
  }

  private _metric(value: string, label: string) {
    return html`<div class="metric"><span class="value">${value}</span><span class="label">${label}</span></div>`;
  }

  render() {
    if (!this.open) return nothing;
    const language = this.hass?.language;
    const detail = this._detail;
    return html`
      <div class="overlay" @click=${(event: Event) => event.target === event.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          ${detail
            ? html`
                <header>
                  <div class="icon"><ha-icon .icon=${detail.task.icon}></ha-icon></div>
                  <div>
                    <div class="name">${detail.task.name}</div>
                    <div class="meta">${
                      detail.task.category
                        ? `${detail.task.category} · ${detail.task.recurrence_summary}`
                        : detail.task.recurrence_summary
                    }</div>
                  </div>
                  <button aria-label=${t(language, "close")} @click=${this._close}>✕</button>
                </header>
                <div class="content">
                  <div class="next">
                    <span>${t(language, "nextDue")} · ${detail.task.due_date}</span>
                    <strong>${statusText(detail.task.days_until_due, language)}</strong>
                  </div>
                  <div class="metrics">
                    ${this._metric(String(detail.stats.total), t(language, "statsCompleted"))}
                    ${this._metric(formatPercent(detail.stats.on_time_rate), t(language, "statsOnTime"))}
                    ${this._metric(
                      detail.stats.avg_deviation === null
                        ? "—"
                        : deviationText(detail.stats.avg_deviation, language),
                      t(language, "statsAvgDeviation"),
                    )}
                    ${this._metric(String(detail.stats.current_streak), t(language, "statsStreak"))}
                  </div>
                  <div class="secondary">
                    <span>${t(language, "maxOverdue")} <strong>${detail.stats.max_overdue === null ? "—" : detail.stats.max_overdue}</strong></span>
                    <span>${t(language, "avgInterval")} <strong>${detail.stats.avg_interval === null ? "—" : detail.stats.avg_interval}</strong></span>
                    <span>${t(language, "lastCompleted")} <strong>${detail.stats.last_completed_at ?? "—"}</strong></span>
                  </div>
                  <div class="section-title">
                    <span>${t(language, "history")}</span>
                    <span>${t(language, "historyCount", { n: detail.history_total })}</span>
                  </div>
                  ${detail.history.length === 0
                    ? html`<div class="empty">${t(language, "emptyHistory")}</div>`
                    : html`<ol class="timeline">
                        ${detail.history.map(
                          (entry, index) => html`
                            <li>
                              <span class="dot ${entry.deviation_days > 0 ? "late" : ""}"></span>
                              <div class="history-main">
                                <span class="date">${entry.completed_at}</span>
                                <span class="deviation">${deviationText(entry.deviation_days, language)}</span>
                                <span class="due">${t(language, "dueAtCompletion", { date: entry.due_date_at_completion })}</span>
                              </div>
                              ${entry.retroactive
                                ? html`<span class="badge">${t(language, "retroactive")}</span>`
                                : nothing}
                              ${index === 0
                                ? html`<button class="undo" ?disabled=${this._busy} @click=${this._undo}>
                                    ${t(language, "undo")}
                                  </button>`
                                : nothing}
                            </li>
                          `,
                        )}
                      </ol>`}
                  ${detail.history.length < detail.history_total
                    ? html`<button class="load-more" ?disabled=${this._loading} @click=${() => this._load(detail.history.length, true, PAGE_SIZE)}>
                        ${detail.history.length <= INITIAL_SIZE ? t(language, "viewAll") : t(language, "loadMore")}
                      </button>`
                    : nothing}
                  ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
                </div>
                <footer>
                  <button @click=${this._emitEdit}>${t(language, "edit")}</button>
                  <button class="danger" @click=${this._emitDelete}>${t(language, "delete")}</button>
                </footer>
              `
            : html`
                <div class="content" style="padding-top:16px">
                  <div class="empty">${this._loading ? t(language, "loading") : t(language, "retry")}</div>
                  ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
                </div>
                <footer><button @click=${this._close}>${t(language, "close")}</button></footer>
              `}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-chore-detail-dialog": DetailDialog;
  }
}
```

- [ ] **Step 5: 运行测试确认通过**

Run: `npm test -- --run src/dialogs/detail-dialog.test.ts`

Expected: `2 passed`。

- [ ] **Step 6: 提交**

```bash
git add frontend/src/i18n.ts frontend/src/dialogs/detail-dialog.ts frontend/src/dialogs/detail-dialog.test.ts
git commit -m "feat: 添加任务详情统计与时间线弹窗

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 5: 新建/编辑单页表单

**Files:**
- Modify: `frontend/src/i18n.ts`（追加表单文案键）
- Create: `frontend/src/dialogs/form-dialog.ts`
- Test: `frontend/src/dialogs/form-dialog.test.ts`

**Interfaces:**
- Consumes: `ChoreApi.create/update/suggestIcon/previewSchedule`、`TaskSummary`、`Recurrence`、`t`、`todayIso`
- Produces:
  - 元素 `ha-chore-form-dialog`：属性 `open`、`task?`、`hass`
  - 事件 `saved`（detail: `{task}`）、`closed`

- [ ] **Step 1: 扩展 i18n**

在两个词典的 `historyCount` 行后各插入：

```ts
// frontend/src/i18n.ts —— 中文词典
  historyCount: "共 {n} 条记录",
  createTitle: "新建任务",
  editTitle: "编辑任务",
  startDate: "起始日期",
  dayOfMonth: "每月几号",
  monthLabel: "月份",
  dayLabel: "日期",
  weekdaysLabel: "星期",
  tagsHint: "输入后按回车添加",
  beforeLabel: "提前提醒（天）",
  overdueLabel: "逾期提醒（天）",
  remindersHint: "输入天数后按回车添加；两组都留空表示不提醒",
  optionalDue: "可选，留空自动计算",
  invalidReminder: "提醒天数必须是大于等于 0 的整数",
  iconSuggesting: "正在推荐图标…",
  previewSchedule: "预计下次到期：{date}",
```

```ts
// frontend/src/i18n.ts —— 英文词典
  historyCount: "{n} records",
  createTitle: "New chore",
  editTitle: "Edit chore",
  startDate: "Start date",
  dayOfMonth: "Day of month",
  monthLabel: "Month",
  dayLabel: "Day",
  weekdaysLabel: "Weekdays",
  tagsHint: "Press Enter to add",
  beforeLabel: "Remind before (days)",
  overdueLabel: "Remind when overdue (days)",
  remindersHint: "Press Enter to add a day; leave both empty for none",
  optionalDue: "Optional; calculated when empty",
  invalidReminder: "Reminder days must be integers greater than or equal to 0",
  iconSuggesting: "Suggesting icon…",
  previewSchedule: "Expected next due: {date}",
```

- [ ] **Step 2: 写失败测试**

```ts
// frontend/src/dialogs/form-dialog.test.ts
import { fixture, html } from "@open-wc/testing";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HassLike, TaskSummary } from "../types";
import { TaskFormDialog } from "./form-dialog";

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

afterEach(() => {
  document.body.innerHTML = "";
});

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
```

- [ ] **Step 3: 运行测试确认失败**

Run: `npm test -- --run src/dialogs/form-dialog.test.ts`

Expected: FAIL，`Cannot find module './form-dialog'`。

- [ ] **Step 4: 实现表单弹窗**

```ts
// frontend/src/dialogs/form-dialog.ts
import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { t } from "../i18n";
import type { HassLike, Recurrence, TaskSummary } from "../types";
import { todayIso } from "../util";
import { ChoreApi } from "../ws";

type RecurrenceType = "after_completion" | "fixed";
type Preset = "every_n_days" | "weekly" | "monthly" | "yearly" | "cron";

const WEEKDAY_LABELS_ZH = ["一", "二", "三", "四", "五", "六", "日"];
const WEEKDAY_LABELS_EN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function weekdayLabels(language: string | undefined): string[] {
  return language?.toLowerCase().startsWith("zh") ? WEEKDAY_LABELS_ZH : WEEKDAY_LABELS_EN;
}

@customElement("ha-chore-form-dialog")
export class TaskFormDialog extends LitElement {
  @property({ type: Boolean }) open = false;
  @property({ attribute: false }) task?: TaskSummary;
  @property({ attribute: false }) hass?: HassLike;

  @state() private _name = "";
  @state() private _icon = "mdi:calendar-check";
  @state() private _category = "";
  @state() private _tagList: string[] = [];
  @state() private _tagDraft = "";
  @state() private _type: RecurrenceType = "after_completion";
  @state() private _preset: Preset = "monthly";
  @state() private _interval = 7;
  @state() private _startDate = todayIso();
  @state() private _weekdays: number[] = [1];
  @state() private _dayOfMonth = 1;
  @state() private _month = 1;
  @state() private _day = 1;
  @state() private _cron = "0 0 1 * *";
  @state() private _lastCompleted = "";
  @state() private _dueDate = "";
  @state() private _initialDueDate = "";
  @state() private _inherit = true;
  @state() private _beforeDays: number[] = [];
  @state() private _beforeDraft = "";
  @state() private _overdueDays: number[] = [];
  @state() private _overdueDraft = "";
  @state() private _error = "";
  @state() private _busy = false;
  @state() private _iconTouched = false;
  @state() private _suggesting = false;
  @state() private _nextDue = "";
  @state() private _previewKey = "";

  private _api?: ChoreApi;

  static styles = css`
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 20;
    }
    .dialog {
      width: min(460px, 100%);
      max-height: 90vh;
      overflow: auto;
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
      border-radius: var(--ha-card-border-radius, 16px);
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.35);
    }
    header {
      display: flex;
      align-items: center;
      padding: 16px 18px 8px;
      font-weight: 600;
      font-size: 15px;
      position: sticky;
      top: 0;
      background: var(--card-background-color, #fff);
      z-index: 1;
    }
    header button {
      margin-left: auto;
      background: none;
      border: none;
      color: var(--secondary-text-color);
      font-size: 16px;
      cursor: pointer;
    }
    .content { padding: 4px 18px 16px; }
    .field { margin-bottom: 12px; }
    label { display: block; font-size: 11px; color: var(--secondary-text-color); margin-bottom: 5px; }
    input[type="text"], input[type="number"], input[type="date"], select {
      width: 100%;
      box-sizing: border-box;
      padding: 9px 10px;
      border-radius: 10px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font-size: 13px;
    }
    .row { display: flex; gap: 8px; }
    .row > * { flex: 1; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip {
      padding: 6px 10px;
      border-radius: 999px;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--primary-text-color);
      font-size: 11px;
      cursor: pointer;
    }
    .chip.active {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
      padding: 6px;
      border: 1px solid var(--divider-color);
      border-radius: 10px;
    }
    .tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 7px;
      border-radius: 999px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      font-size: 11px;
    }
    .tag button {
      background: none;
      border: none;
      color: var(--secondary-text-color);
      cursor: pointer;
      font-size: 11px;
      padding: 0;
    }
    .tags input {
      flex: 1;
      min-width: 80px;
      border: none;
      background: none;
      color: var(--primary-text-color);
      font-size: 12px;
      padding: 3px;
      outline: none;
    }
    .hint { font-size: 10px; color: var(--secondary-text-color); margin-top: 4px; }
    .preview {
      padding: 9px 10px;
      border-radius: 10px;
      background: rgba(46, 160, 67, 0.12);
      color: var(--success-color, #1a7f37);
      font-size: 11px;
      margin-bottom: 12px;
    }
    .checkbox {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      margin-bottom: 8px;
    }
    .checkbox input { width: auto; }
    .error {
      padding: 8px 10px;
      border-radius: 9px;
      background: rgba(229, 72, 77, 0.12);
      color: var(--error-color);
      font-size: 11px;
      margin-bottom: 10px;
    }
    footer {
      display: flex;
      gap: 8px;
      padding: 12px 18px;
      border-top: 1px solid var(--divider-color);
      position: sticky;
      bottom: 0;
      background: var(--card-background-color, #fff);
    }
    footer button {
      flex: 1;
      padding: 10px;
      border-radius: 9px;
      border: none;
      cursor: pointer;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: var(--primary-text-color);
      font-size: 12px;
    }
    footer .save { background: var(--primary-color); color: var(--text-primary-color, #fff); font-weight: 600; }
    footer button:disabled { opacity: 0.6; cursor: default; }
  `;

  protected updated(changed: PropertyValues<this>): void {
    if (this.open && (changed.has("open") || changed.has("task"))) {
      this._reset();
    }
    if (this.open) {
      const key = this._draftKey();
      if (key !== this._previewKey) {
        this._previewKey = key;
        void this._refreshPreview();
      }
    }
  }

  private _reset(): void {
    const task = this.task;
    this._error = "";
    this._busy = false;
    this._suggesting = false;
    this._iconTouched = Boolean(task);
    this._type = "after_completion";
    this._preset = "monthly";
    this._interval = 7;
    this._startDate = todayIso();
    this._weekdays = [1];
    this._dayOfMonth = 1;
    this._month = 1;
    this._day = 1;
    this._cron = "0 0 1 * *";
    this._inherit = true;
    this._beforeDays = [];
    this._beforeDraft = "";
    this._overdueDays = [];
    this._overdueDraft = "";
    this._dueDate = "";
    this._initialDueDate = "";
    this._lastCompleted = "";
    this._nextDue = "";
    this._previewKey = "";
    this._name = "";
    this._icon = "mdi:calendar-check";
    this._category = "";
    this._tagList = [];
    this._tagDraft = "";
    if (!task) {
      this._lastCompleted = todayIso();
      return;
    }

    this._name = task.name;
    this._icon = task.icon;
    this._category = task.category ?? "";
    this._tagList = [...task.tags];
    this._dueDate = task.due_date;
    this._initialDueDate = task.due_date;
    this._lastCompleted = task.last_completed_at ?? "";
    this._inherit = task.reminders.before_days === null && task.reminders.overdue_days === null;
    this._beforeDays = [...(task.reminders.before_days ?? [])];
    this._overdueDays = [...(task.reminders.overdue_days ?? [])];
    const recurrence = task.recurrence;
    if (recurrence.type === "after_completion") {
      this._type = "after_completion";
      this._interval = recurrence.interval_days ?? 7;
      return;
    }
    this._type = "fixed";
    if (recurrence.cron) {
      this._preset = "cron";
      this._cron = recurrence.cron;
      return;
    }
    this._preset = recurrence.preset ?? "monthly";
    this._interval = recurrence.interval_days ?? 7;
    this._startDate = recurrence.start_date ?? todayIso();
    this._weekdays = recurrence.weekdays ?? [1];
    this._dayOfMonth = recurrence.day_of_month ?? 1;
    this._month = recurrence.month ?? 1;
    this._day = recurrence.day ?? 1;
  }

  private _apiInstance(): ChoreApi | undefined {
    if (!this._api && this.hass) this._api = new ChoreApi(this.hass);
    return this._api;
  }

  private _draftKey(): string {
    return JSON.stringify([
      this._type,
      this._preset,
      this._interval,
      this._startDate,
      this._weekdays,
      this._dayOfMonth,
      this._month,
      this._day,
      this._cron,
      this._lastCompleted,
    ]);
  }

  private _draftRecurrence(): Recurrence | null {
    if (this._type === "after_completion") {
      return { type: "after_completion", interval_days: this._interval };
    }
    switch (this._preset) {
      case "every_n_days":
        return {
          type: "fixed",
          preset: "every_n_days",
          interval_days: this._interval,
          start_date: this._startDate,
        };
      case "weekly":
        if (this._weekdays.length === 0) return null;
        return {
          type: "fixed",
          preset: "weekly",
          weekdays: [...this._weekdays].sort((a, b) => a - b),
          start_date: this._startDate,
        };
      case "monthly":
        return { type: "fixed", preset: "monthly", day_of_month: this._dayOfMonth };
      case "yearly":
        return { type: "fixed", preset: "yearly", month: this._month, day: this._day };
      case "cron":
        return { type: "fixed", cron: this._cron.trim() };
      default:
        return null;
    }
  }

  private async _refreshPreview(): Promise<void> {
    const recurrence = this._draftRecurrence();
    if (!recurrence) {
      this._nextDue = "";
      return;
    }
    const api = this._apiInstance();
    if (!api) return;
    const lastCompleted =
      this._type === "after_completion" && this._lastCompleted ? this._lastCompleted : undefined;
    try {
      const result = await api.previewSchedule(recurrence, lastCompleted);
      this._nextDue = result.next_due;
    } catch {
      this._nextDue = "";
    }
  }

  private _addTag(): void {
    const tag = this._tagDraft.trim();
    if (!tag) return;
    if (!this._tagList.includes(tag)) this._tagList = [...this._tagList, tag];
    this._tagDraft = "";
  }

  private _removeTag(tag: string): void {
    this._tagList = this._tagList.filter((value) => value !== tag);
  }

  private _addReminder(kind: "before" | "overdue"): void {
    const language = this.hass?.language;
    const draft = kind === "before" ? this._beforeDraft : this._overdueDraft;
    if (!/^\d+$/.test(draft.trim())) {
      this._error = t(language, "invalidReminder");
      return;
    }
    const days = Number(draft);
    const current = kind === "before" ? this._beforeDays : this._overdueDays;
    if (!current.includes(days)) {
      const next = [...current, days].sort((a, b) => a - b);
      if (kind === "before") this._beforeDays = next;
      else this._overdueDays = next;
    }
    if (kind === "before") this._beforeDraft = "";
    else this._overdueDraft = "";
    this._error = "";
  }

  private _removeReminder(kind: "before" | "overdue", days: number): void {
    if (kind === "before") {
      this._beforeDays = this._beforeDays.filter((value) => value !== days);
    } else {
      this._overdueDays = this._overdueDays.filter((value) => value !== days);
    }
  }

  private _buildRecurrence(language: string | undefined): Recurrence | null {
    if (this._type === "after_completion") {
      if (!Number.isInteger(this._interval) || this._interval < 1) {
        this._error = t(language, "errorInterval");
        return null;
      }
      return { type: "after_completion", interval_days: this._interval };
    }
    switch (this._preset) {
      case "every_n_days":
        if (!Number.isInteger(this._interval) || this._interval < 1) {
          this._error = t(language, "errorInterval");
          return null;
        }
        return {
          type: "fixed",
          preset: "every_n_days",
          interval_days: this._interval,
          start_date: this._startDate,
        };
      case "weekly":
        if (this._weekdays.length === 0) {
          this._error = t(language, "errorWeekday");
          return null;
        }
        return {
          type: "fixed",
          preset: "weekly",
          weekdays: [...this._weekdays].sort((a, b) => a - b),
          start_date: this._startDate,
        };
      case "monthly":
        if (this._dayOfMonth < 1 || this._dayOfMonth > 31) {
          this._error = t(language, "errorYearly");
          return null;
        }
        return { type: "fixed", preset: "monthly", day_of_month: this._dayOfMonth };
      case "yearly":
        if (this._month < 1 || this._month > 12 || this._day < 1 || this._day > 31) {
          this._error = t(language, "errorYearly");
          return null;
        }
        return { type: "fixed", preset: "yearly", month: this._month, day: this._day };
      case "cron":
        if (this._cron.trim().split(/\s+/).length !== 5) {
          this._error = t(language, "errorCron");
          return null;
        }
        return { type: "fixed", cron: this._cron.trim() };
      default:
        this._error = t(language, "errorYearly");
        return null;
    }
  }

  private async _save(): Promise<void> {
    const language = this.hass?.language;
    this._error = "";
    const name = this._name.trim();
    if (!name) {
      this._error = t(language, "errorName");
      return;
    }
    const recurrence = this._buildRecurrence(language);
    if (!recurrence) return;

    const payload: Record<string, unknown> = {
      name,
      icon: this._icon || "mdi:calendar-check",
      category: this._category.trim() || null,
      tags: [...this._tagList],
      recurrence,
      reminders: this._inherit
        ? null
        : {
            before_days: [...this._beforeDays],
            overdue_days: [...this._overdueDays],
          },
    };
    if (this._dueDate && this._dueDate !== this._initialDueDate) {
      payload.due_date = this._dueDate;
    }
    if (!this.task && this._type === "after_completion" && this._lastCompleted) {
      payload.last_completed_at = this._lastCompleted;
    }

    this._busy = true;
    try {
      const result = this.task
        ? await this._apiInstance()!.update(this.task.task_id, payload)
        : await this._apiInstance()!.create(payload);
      this.dispatchEvent(new CustomEvent("saved", { detail: { task: result.task } }));
      this._close();
    } catch (err) {
      this._error = String(err);
    } finally {
      this._busy = false;
    }
  }

  private _close(): void {
    this.dispatchEvent(new CustomEvent("closed"));
  }

  private async _suggestIcon(): Promise<void> {
    if (this._iconTouched || !this._name.trim()) return;
    this._suggesting = true;
    try {
      const result = await this._apiInstance()!.suggestIcon(this._name.trim());
      if (!this._iconTouched && result.icon) this._icon = result.icon;
    } catch {
      // 建议失败不影响手动选择
    } finally {
      this._suggesting = false;
    }
  }

  private _toggleWeekday(index: number): void {
    if (this._weekdays.includes(index)) {
      this._weekdays = this._weekdays.filter((value) => value !== index);
    } else {
      this._weekdays = [...this._weekdays, index];
    }
  }

  private _chip(active: boolean, label: string, onClick: () => void) {
    return html`<button class="chip ${active ? "active" : ""}" @click=${onClick}>${label}</button>`;
  }

  render() {
    if (!this.open) return nothing;
    const language = this.hass?.language;
    const labels = weekdayLabels(language);
    return html`
      <div class="overlay" @click=${(event: Event) => event.target === event.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          <header>
            <span>${this.task ? t(language, "editTitle") : t(language, "createTitle")}</span>
            <button aria-label=${t(language, "close")} @click=${this._close}>✕</button>
          </header>
          <div class="content">
            ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
            <div class="field">
              <label>${t(language, "nameLabel")}</label>
              <input
                class="field-name"
                type="text"
                .value=${this._name}
                @input=${(event: Event) => (this._name = (event.target as HTMLInputElement).value)}
                @blur=${this._suggestIcon}
              />
            </div>
            <div class="field">
              <label>${t(language, "iconLabel")}</label>
              ${customElements.get("ha-icon-picker")
                ? html`<ha-icon-picker
                    .hass=${this.hass}
                    .value=${this._icon}
                    @value-changed=${(event: CustomEvent<{ value: string }>) => {
                      this._icon = event.detail.value;
                      this._iconTouched = true;
                    }}
                  ></ha-icon-picker>`
                : html`<input
                    class="field-icon"
                    type="text"
                    placeholder="mdi:calendar-check"
                    .value=${this._icon}
                    @input=${(event: Event) => {
                      this._icon = (event.target as HTMLInputElement).value;
                      this._iconTouched = true;
                    }}
                  />`}
              ${this._suggesting ? html`<div class="hint">${t(language, "iconSuggesting")}</div>` : nothing}
            </div>
            <div class="row">
              <div class="field">
                <label>${t(language, "categoryLabel")}</label>
                <input
                  type="text"
                  .value=${this._category}
                  @input=${(event: Event) => (this._category = (event.target as HTMLInputElement).value)}
                />
              </div>
              <div class="field">
                <label>${t(language, "tagsLabel")}</label>
                <div class="tags">
                  ${this._tagList.map(
                    (tag) => html`<span class="tag">
                      ${tag}
                      <button type="button" @click=${() => this._removeTag(tag)}>×</button>
                    </span>`,
                  )}
                  <input
                    class="tag-input"
                    type="text"
                    placeholder=${t(language, "tagsHint")}
                    .value=${this._tagDraft}
                    @input=${(event: Event) => (this._tagDraft = (event.target as HTMLInputElement).value)}
                    @keydown=${(event: KeyboardEvent) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        this._addTag();
                      }
                    }}
                  />
                </div>
              </div>
            </div>
            <div class="field">
              <label>${t(language, "recurrenceLabel")}</label>
              <div class="chips">
                ${this._chip(
                  this._type === "after_completion",
                  t(language, "afterCompletion"),
                  () => (this._type = "after_completion"),
                )}
                ${this._chip(this._type === "fixed", t(language, "fixedDate"), () => (this._type = "fixed"))}
              </div>
            </div>
            ${this._type === "after_completion"
              ? html`
                  <div class="row">
                    <div class="field">
                      <label>${t(language, "intervalDays", { n: this._interval })}</label>
                      <input
                        class="field-interval"
                        type="number"
                        min="1"
                        .value=${String(this._interval)}
                        @input=${(event: Event) => (this._interval = Number((event.target as HTMLInputElement).value))}
                      />
                    </div>
                    <div class="field">
                      <label>${t(language, "lastCompletedLabel")}</label>
                      <input
                        type="date"
                        max=${todayIso()}
                        ?disabled=${Boolean(this.task)}
                        .value=${this._lastCompleted}
                        @change=${(event: Event) => (this._lastCompleted = (event.target as HTMLInputElement).value)}
                      />
                    </div>
                  </div>
                `
              : html`
                  <div class="field">
                    <div class="chips">
                      ${this._chip(this._preset === "every_n_days", t(language, "everyNDays"), () => (this._preset = "every_n_days"))}
                      ${this._chip(this._preset === "weekly", t(language, "weekly"), () => (this._preset = "weekly"))}
                      ${this._chip(this._preset === "monthly", t(language, "monthly"), () => (this._preset = "monthly"))}
                      ${this._chip(this._preset === "yearly", t(language, "yearly"), () => (this._preset = "yearly"))}
                      ${this._chip(this._preset === "cron", t(language, "cron"), () => (this._preset = "cron"))}
                    </div>
                  </div>
                  ${this._preset === "every_n_days"
                    ? html`
                        <div class="row">
                          <div class="field">
                            <label>${t(language, "intervalDays", { n: this._interval })}</label>
                            <input
                              class="field-interval"
                              type="number"
                              min="1"
                              .value=${String(this._interval)}
                              @input=${(event: Event) => (this._interval = Number((event.target as HTMLInputElement).value))}
                            />
                          </div>
                          <div class="field">
                            <label>${t(language, "startDate")}</label>
                            <input
                              type="date"
                              .value=${this._startDate}
                              @change=${(event: Event) => (this._startDate = (event.target as HTMLInputElement).value)}
                            />
                          </div>
                        </div>
                      `
                    : nothing}
                  ${this._preset === "weekly"
                    ? html`
                        <div class="field">
                          <label>${t(language, "weekdaysLabel")}</label>
                          <div class="chips">
                            ${labels.map((label, index) =>
                              this._chip(this._weekdays.includes(index), label, () => this._toggleWeekday(index)),
                            )}
                          </div>
                        </div>
                        <div class="field">
                          <label>${t(language, "startDate")}</label>
                          <input
                            type="date"
                            .value=${this._startDate}
                            @change=${(event: Event) => (this._startDate = (event.target as HTMLInputElement).value)}
                          />
                        </div>
                      `
                    : nothing}
                  ${this._preset === "monthly"
                    ? html`
                        <div class="field">
                          <label>${t(language, "dayOfMonth")}</label>
                          <input
                            class="field-day"
                            type="number"
                            min="1"
                            max="31"
                            .value=${String(this._dayOfMonth)}
                            @input=${(event: Event) => (this._dayOfMonth = Number((event.target as HTMLInputElement).value))}
                          />
                        </div>
                      `
                    : nothing}
                  ${this._preset === "yearly"
                    ? html`
                        <div class="row">
                          <div class="field">
                            <label>${t(language, "monthLabel")}</label>
                            <input
                              type="number"
                              min="1"
                              max="12"
                              .value=${String(this._month)}
                              @input=${(event: Event) => (this._month = Number((event.target as HTMLInputElement).value))}
                            />
                          </div>
                          <div class="field">
                            <label>${t(language, "dayLabel")}</label>
                            <input
                              class="field-day"
                              type="number"
                              min="1"
                              max="31"
                              .value=${String(this._day)}
                              @input=${(event: Event) => (this._day = Number((event.target as HTMLInputElement).value))}
                            />
                          </div>
                        </div>
                      `
                    : nothing}
                  ${this._preset === "cron"
                    ? html`
                        <div class="field">
                          <label>${t(language, "cron")}</label>
                          <input
                            type="text"
                            .value=${this._cron}
                            @input=${(event: Event) => (this._cron = (event.target as HTMLInputElement).value)}
                          />
                          <div class="hint">0 0 1 * *</div>
                        </div>
                      `
                    : nothing}
                `}
            <div class="preview">
              ${this._nextDue
                ? t(language, "previewSchedule", { date: this._nextDue })
                : t(language, "previewPending")}
            </div>
            <div class="field">
              <label>${t(language, "dueDateLabel")}</label>
              <input
                type="date"
                .value=${this._dueDate}
                @change=${(event: Event) => (this._dueDate = (event.target as HTMLInputElement).value)}
              />
              <div class="hint">${t(language, "optionalDue")}</div>
            </div>
            <div class="field">
              <label>${t(language, "remindersLabel")}</label>
              <div class="checkbox">
                <input
                  type="checkbox"
                  .checked=${this._inherit}
                  @change=${(event: Event) => (this._inherit = (event.target as HTMLInputElement).checked)}
                />
                <span>${t(language, "inheritReminders")}</span>
              </div>
              ${this._inherit
                ? nothing
                : html`
                    <div class="field">
                      <label>${t(language, "beforeLabel")}</label>
                      <div class="tags">
                        ${this._beforeDays.map(
                          (days) => html`<span class="tag">
                            ${days}
                            <button type="button" @click=${() => this._removeReminder("before", days)}>×</button>
                          </span>`,
                        )}
                        <input
                          class="before-input"
                          type="text"
                          inputmode="numeric"
                          .value=${this._beforeDraft}
                          @input=${(event: Event) => (this._beforeDraft = (event.target as HTMLInputElement).value)}
                          @keydown=${(event: KeyboardEvent) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              this._addReminder("before");
                            }
                          }}
                        />
                      </div>
                    </div>
                    <div class="field">
                      <label>${t(language, "overdueLabel")}</label>
                      <div class="tags">
                        ${this._overdueDays.map(
                          (days) => html`<span class="tag">
                            ${days}
                            <button type="button" @click=${() => this._removeReminder("overdue", days)}>×</button>
                          </span>`,
                        )}
                        <input
                          class="overdue-input"
                          type="text"
                          inputmode="numeric"
                          .value=${this._overdueDraft}
                          @input=${(event: Event) => (this._overdueDraft = (event.target as HTMLInputElement).value)}
                          @keydown=${(event: KeyboardEvent) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              this._addReminder("overdue");
                            }
                          }}
                        />
                      </div>
                    </div>
                    <div class="hint">${t(language, "remindersHint")}</div>
                  `}
            </div>
          </div>
          <footer>
            <button @click=${this._close}>${t(language, "cancel")}</button>
            <button class="save" ?disabled=${this._busy} @click=${this._save}>${t(language, "save")}</button>
          </footer>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-chore-form-dialog": TaskFormDialog;
  }
}
```

- [ ] **Step 5: 运行测试确认通过**

Run: `npm test -- --run src/dialogs/form-dialog.test.ts`

Expected: `2 passed`。

- [ ] **Step 6: 提交**

```bash
git add frontend/src/i18n.ts frontend/src/dialogs/form-dialog.ts frontend/src/dialogs/form-dialog.test.ts
git commit -m "feat: 添加任务新建编辑表单

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 6: 主卡片（订阅、筛选、列表、弹窗编排）

**Files:**
- Create: `frontend/src/ha-chore-card.ts`
- Modify: `frontend/src/index.ts`（导出并注册卡片）
- Test: `frontend/src/ha-chore-card.test.ts`

**Interfaces:**
- Consumes: `ChoreApi.subscribe`、`sortTasks/filterTasks/summarize/collectFacets/summaryText`、全部弹窗元素
- Produces: 元素 `ha-chore-card`，支持 `hass`、`config: CardConfig`、`setConfig(config)`、`getCardSize()`

- [ ] **Step 1: 写失败测试**

```ts
// frontend/src/ha-chore-card.test.ts
import { fixture, html } from "@open-wc/testing";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HassLike, Snapshot, TaskSummary } from "./types";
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

afterEach(() => {
  document.body.innerHTML = "";
});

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
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- --run src/ha-chore-card.test.ts`

Expected: FAIL，`Cannot find module './ha-chore-card'`。

- [ ] **Step 3: 实现主卡片**

```ts
// frontend/src/ha-chore-card.ts
import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { collectFacets, filterTasks, sortTasks, summarize, summaryText } from "./data";
import { statusText, t } from "./i18n";
import type { CardConfig, Filter, HassLike, Snapshot, TaskSummary } from "./types";
import { ChoreApi } from "./ws";
import "./dialogs/complete-dialog";
import "./dialogs/delete-dialog";
import "./dialogs/detail-dialog";
import "./dialogs/form-dialog";

@customElement("ha-chore-card")
export class HaChoreCard extends LitElement {
  @property({ attribute: false }) public hass?: HassLike;
  @property({ attribute: false }) public config?: CardConfig;

  @state() private _snapshot?: Snapshot;
  @state() private _loading = true;
  @state() private _error = "";
  @state() private _filter: Filter = "all";
  @state() private _facet?: { type: "category" | "tag"; value: string };
  @state() private _completeTask?: TaskSummary;
  @state() private _detailTaskId?: string;
  @state() private _formTask?: TaskSummary | null;
  @state() private _formOpen = false;
  @state() private _deleteTask?: TaskSummary;

  private _unsubscribe?: () => void;

  public setConfig(config: CardConfig): void {
    this.config = config;
    if (config.default_filter) this._filter = config.default_filter;
  }

  public getCardSize(): number {
    const count = this._snapshot?.tasks.length ?? 0;
    return 2 + Math.min(count, 8);
  }

  disconnectedCallback(): void {
    this._unsubscribe?.();
    this._unsubscribe = undefined;
    super.disconnectedCallback();
  }

  protected updated(changed: PropertyValues<this>): void {
    if (changed.has("hass") && this.hass && !this._unsubscribe) void this._subscribe();
  }

  private async _subscribe(): Promise<void> {
    if (!this.hass) return;
    this._unsubscribe?.();
    this._unsubscribe = undefined;
    this._error = "";
    try {
      this._unsubscribe = await new ChoreApi(this.hass).subscribe((snapshot) => {
        this._snapshot = snapshot;
        this._loading = false;
      });
    } catch (err) {
      this._error = String(err);
      this._loading = false;
    }
  }

  private _toast(message: string): void {
    this.dispatchEvent(
      new CustomEvent("hass-notification", {
        detail: { message },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _setFilter(filter: Filter): void {
    this._filter = filter;
  }

  private _toggleFacet(facet: { type: "category" | "tag"; value: string }): void {
    if (this._facet?.type === facet.type && this._facet.value === facet.value) {
      this._facet = undefined;
    } else {
      this._facet = facet;
    }
  }

  private _openComplete(task: TaskSummary): void {
    this._completeTask = task;
  }

  private _openDetail(task: TaskSummary): void {
    this._detailTaskId = task.task_id;
  }

  private _openCreate(): void {
    this._formTask = null;
    this._formOpen = true;
  }

  private _openEdit(task: TaskSummary): void {
    this._detailTaskId = undefined;
    this._formTask = task;
    this._formOpen = true;
  }

  private _openDelete(task: TaskSummary): void {
    this._detailTaskId = undefined;
    this._deleteTask = task;
  }

  private _renderFilterButton(filter: Filter, label: string, count: number) {
    return html`
      <button
        class="filter ${this._filter === filter ? "active" : ""}"
        data-filter=${filter}
        @click=${() => this._setFilter(filter)}
      >
        ${label}<span class="count">${count}</span>
      </button>
    `;
  }

  private _renderRow(task: TaskSummary, language: string | undefined) {
    const overdue = task.days_until_due < 0;
    return html`
      <div
        class="task-row ${overdue ? "overdue" : ""}"
        data-task-id=${task.task_id}
        @click=${() => this._openDetail(task)}
      >
        <div class="icon"><ha-icon .icon=${task.icon}></ha-icon></div>
        <div class="main">
          <div class="name">${task.name}</div>
          <div class="meta">${task.category ?? task.recurrence_summary}</div>
        </div>
        <div class="status">${statusText(task.days_until_due, language)}</div>
        <button
          class="complete"
          aria-label=${t(language, "complete")}
          @click=${(event: Event) => {
            event.stopPropagation();
            this._openComplete(task);
          }}
        >
          ✓
        </button>
      </div>
    `;
  }

  render() {
    const language = this.hass?.language;
    const tasks = this._snapshot?.tasks ?? [];
    const counts = summarize(tasks);
    const facets = collectFacets(tasks);
    const visible = sortTasks(filterTasks(tasks, this._filter, this._facet));
    return html`
      <ha-card class=${this.config?.compact ? "compact" : ""}>
        <div class="header">
          <div>
            <div class="title">${this.config?.title ?? t(language, "title")}</div>
            ${this.config?.show_summary === false
              ? nothing
              : html`<div class="summary">${summaryText(tasks, language ?? "en")}</div>`}
          </div>
        </div>
        <div class="filters">
          ${this._renderFilterButton("all", t(language, "all"), tasks.length)}
          ${this._renderFilterButton("overdue", t(language, "overdue"), counts.overdue)}
          ${this._renderFilterButton("today", t(language, "today"), counts.today)}
          ${this._renderFilterButton("week", t(language, "week"), counts.week)}
        </div>
        ${facets.length > 0
          ? html`<div class="facets">
              ${facets.map(
                (facet) => html`
                  <button
                    class="chip ${this._facet?.type === facet.type && this._facet.value === facet.value ? "active" : ""}"
                    @click=${() => this._toggleFacet(facet)}
                  >
                    ${facet.value}
                  </button>
                `,
              )}
            </div>`
          : nothing}
        ${this._loading
          ? html`<div class="state">${t(language, "loading")}</div>`
          : this._error
            ? html`<div class="state error">${this._error}</div>`
            : visible.length === 0
              ? html`<div class="state">${t(language, "noTasks")}</div>`
              : html`<div class="list">${visible.map((task) => this._renderRow(task, language))}</div>`}
        <button class="add" aria-label=${t(language, "addTask")} @click=${this._openCreate}>＋</button>
      </ha-card>
      <ha-chore-complete-dialog
        .hass=${this.hass}
        .task=${this._completeTask}
        .open=${Boolean(this._completeTask)}
        @closed=${() => (this._completeTask = undefined)}
        @completed=${() => this._toast(t(language, "completedToast"))}
      ></ha-chore-complete-dialog>
      <ha-chore-detail-dialog
        .hass=${this.hass}
        .taskId=${this._detailTaskId}
        .open=${Boolean(this._detailTaskId)}
        @closed=${() => (this._detailTaskId = undefined)}
        @edit=${(event: CustomEvent<{ task: TaskSummary }>) => this._openEdit(event.detail.task)}
        @delete=${(event: CustomEvent<{ task: TaskSummary }>) => this._openDelete(event.detail.task)}
        @changed=${() => this._toast(t(language, "undoneToast"))}
      ></ha-chore-detail-dialog>
      <ha-chore-form-dialog
        .hass=${this.hass}
        .task=${this._formTask ?? undefined}
        .open=${this._formOpen}
        @closed=${() => (this._formOpen = false)}
        @saved=${() => {
          this._formOpen = false;
          this._toast(t(language, "savedToast"));
        }}
      ></ha-chore-form-dialog>
      <ha-chore-delete-dialog
        .hass=${this.hass}
        .task=${this._deleteTask}
        .open=${Boolean(this._deleteTask)}
        @closed=${() => (this._deleteTask = undefined)}
        @deleted=${() => this._toast(t(language, "deletedToast"))}
      ></ha-chore-delete-dialog>
    `;
  }

  static styles = css`
    :host { display: block; }
    ha-card { overflow: hidden; position: relative; }
    .header {
      display: flex;
      align-items: center;
      padding: 14px 16px 8px;
    }
    .title { font-size: 15px; font-weight: 600; }
    .summary { font-size: 11px; color: var(--secondary-text-color); margin-top: 2px; }
    .add {
      position: absolute;
      right: 16px;
      bottom: 16px;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: none;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      font-size: 22px;
      cursor: pointer;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
    }
    .filters {
      display: flex;
      gap: 6px;
      padding: 0 16px 8px;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .filters::-webkit-scrollbar { display: none; }
    .filter { flex-shrink: 0; }
    .filter {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 5px 9px;
      border-radius: 999px;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--secondary-text-color);
      font-size: 11px;
      cursor: pointer;
    }
    .filter.active {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .count { font-size: 10px; opacity: 0.75; }
    .facets {
      display: flex;
      gap: 6px;
      padding: 0 16px 8px;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .facets::-webkit-scrollbar { display: none; }
    .chip {
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--secondary-text-color);
      font-size: 10px;
      cursor: pointer;
    }
    .chip.active { border-color: var(--primary-color); color: var(--primary-color); }
    .chip { flex-shrink: 0; }
    .list { padding: 0 8px 56px; }
    .task-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 8px;
      border-radius: 10px;
      cursor: pointer;
    }
    .task-row:hover { background: var(--secondary-background-color, rgba(127, 127, 127, 0.06)); }
    .task-row.overdue {
      background: rgba(229, 72, 77, 0.1);
      box-shadow: inset 3px 0 0 var(--error-color, #c62828);
      margin-bottom: 2px;
    }
    ha-card.compact .task-row { padding-top: 6px; padding-bottom: 6px; }
    ha-card.compact .meta { display: none; }
    .icon {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: var(--primary-color);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .main { flex: 1; min-width: 0; }
    .name { font-size: 13px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .meta { font-size: 10px; color: var(--secondary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .status { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; }
    .task-row.overdue .status { color: var(--error-color); font-weight: 600; }
    .complete {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--success-color, #2ea043);
      cursor: pointer;
      flex-shrink: 0;
    }
    .state { padding: 22px 16px; text-align: center; font-size: 12px; color: var(--secondary-text-color); }
    .state.error { color: var(--error-color); }
    @media (max-width: 360px) {
      .status { display: none; }
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-chore-card": HaChoreCard;
  }
}
```

在 `frontend/src/index.ts` 中追加：

```ts
export * from "./ha-chore-card";
```

- [ ] **Step 4: 运行测试与类型检查确认通过**

Run:

```bash
npm test -- --run src/ha-chore-card.test.ts
npm run typecheck
```

Expected: `3 passed`，类型检查通过。

- [ ] **Step 5: 提交**

```bash
git add frontend/src/ha-chore-card.ts frontend/src/ha-chore-card.test.ts frontend/src/index.ts
git commit -m "feat: 实现卡片主列表与弹窗编排

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

### Task 7: 卡片编辑器与自定义卡片注册

**Files:**
- Create: `frontend/src/editor.ts`
- Modify: `frontend/src/index.ts`
- Test: `frontend/src/editor.test.ts`
- Test: `frontend/src/index.test.ts`

**Interfaces:**
- Consumes: `CardConfig`、`Filter`、`HassLike`、`t`
- Produces:
  - 元素 `ha-chore-card-editor`：属性 `hass`、方法 `setConfig(config)`；事件 `config-changed`（detail: `{config}`，冒泡）
  - `window.customCards` 中注册 `ha-chore-card`

- [ ] **Step 1: 写失败测试**

```ts
// frontend/src/editor.test.ts
import { fixture, html } from "@open-wc/testing";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HassLike } from "./types";
import { HaChoreCardEditor } from "./editor";

const hass = { language: "zh-Hans" } as unknown as HassLike;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("HaChoreCardEditor", () => {
  it("emits config-changed when the title changes", async () => {
    const editor = await fixture<HaChoreCardEditor>(html`
      <ha-chore-card-editor .hass=${hass}></ha-chore-card-editor>
    `);
    editor.setConfig({ title: "家务", default_filter: "overdue" });
    await editor.updateComplete;

    const changed = vi.fn();
    editor.addEventListener("config-changed", changed);
    const input = editor.shadowRoot!.querySelector<HTMLInputElement>(".field-title")!;
    input.value = "日常事务";
    input.dispatchEvent(new Event("input"));

    expect(changed).toHaveBeenCalledOnce();
    const event = changed.mock.calls[0][0] as CustomEvent<{ config: Record<string, unknown> }>;
    expect(event.detail.config.title).toBe("日常事务");
    expect(event.detail.config.default_filter).toBe("overdue");
  });

  it("emits config-changed when the filter changes", async () => {
    const editor = await fixture<HaChoreCardEditor>(html`
      <ha-chore-card-editor .hass=${hass}></ha-chore-card-editor>
    `);
    editor.setConfig({});
    await editor.updateComplete;

    const changed = vi.fn();
    editor.addEventListener("config-changed", changed);
    const select = editor.shadowRoot!.querySelector<HTMLSelectElement>(".field-filter")!;
    select.value = "week";
    select.dispatchEvent(new Event("change"));

    const event = changed.mock.calls[0][0] as CustomEvent<{ config: Record<string, unknown> }>;
    expect(event.detail.config.default_filter).toBe("week");
  });
});
```

```ts
// frontend/src/index.test.ts
import { describe, expect, it } from "vitest";
import "./index";

declare global {
  interface Window {
    customCards?: Array<Record<string, unknown>>;
  }
}

describe("index registration", () => {
  it("registers the chore card once", () => {
    const registered = (window.customCards ?? []).filter(
      (card) => card.type === "ha-chore-card",
    );
    expect(registered).toHaveLength(1);
    expect(registered[0].name).toBe("周期任务");
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- --run src/editor.test.ts src/index.test.ts`

Expected: FAIL，`Cannot find module './editor'`。

- [ ] **Step 3: 实现编辑器与注册**

```ts
// frontend/src/editor.ts
import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { t } from "./i18n";
import type { CardConfig, Filter, HassLike } from "./types";

@customElement("ha-chore-card-editor")
export class HaChoreCardEditor extends LitElement {
  @property({ attribute: false }) public hass?: HassLike;
  @state() private _config: CardConfig = {};

  public setConfig(config: CardConfig): void {
    this._config = { ...config };
  }

  private _update(patch: Partial<CardConfig>): void {
    this._config = { ...this._config, ...patch };
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this._config },
        bubbles: true,
        composed: true,
      }),
    );
  }

  render() {
    const language = this.hass?.language;
    return html`
      <div class="field">
        <label>${t(language, "configTitle")}</label>
        <input
          class="field-title"
          type="text"
          .value=${this._config.title ?? ""}
          @input=${(event: Event) =>
            this._update({ title: (event.target as HTMLInputElement).value })}
        />
      </div>
      <div class="field">
        <label>${t(language, "configFilter")}</label>
        <select
          class="field-filter"
          .value=${this._config.default_filter ?? "all"}
          @change=${(event: Event) =>
            this._update({ default_filter: (event.target as HTMLSelectElement).value as Filter })}
        >
          <option value="all">${t(language, "all")}</option>
          <option value="overdue">${t(language, "overdue")}</option>
          <option value="today">${t(language, "today")}</option>
          <option value="week">${t(language, "week")}</option>
        </select>
      </div>
      <div class="field checkbox">
        <input
          type="checkbox"
          .checked=${this._config.show_summary !== false}
          @change=${(event: Event) =>
            this._update({ show_summary: (event.target as HTMLInputElement).checked })}
        />
        <span>${t(language, "configSummary")}</span>
      </div>
      <div class="field checkbox">
        <input
          type="checkbox"
          .checked=${this._config.compact === true}
          @change=${(event: Event) =>
            this._update({ compact: (event.target as HTMLInputElement).checked })}
        />
        <span>${t(language, "configCompact")}</span>
      </div>
    `;
  }

  static styles = css`
    .field { margin-bottom: 12px; }
    label { display: block; font-size: 11px; color: var(--secondary-text-color); margin-bottom: 4px; }
    input[type="text"], select {
      width: 100%;
      box-sizing: border-box;
      padding: 8px 10px;
      border-radius: 9px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font-size: 12px;
    }
    .checkbox { display: flex; align-items: center; gap: 8px; font-size: 12px; }
    .checkbox input { width: auto; }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-chore-card-editor": HaChoreCardEditor;
  }
}
```

把 `frontend/src/index.ts` 现有内容替换为：

```ts
export * from "./types";
export * from "./i18n";
export * from "./ws";
export * from "./ha-chore-card";
export * from "./editor";

import "./ha-chore-card";
import "./editor";

declare global {
  interface Window {
    customCards?: Array<Record<string, unknown>>;
  }
}

const CARD_TYPE = "ha-chore-card";

window.customCards = window.customCards ?? [];
if (!window.customCards.some((card) => card.type === CARD_TYPE)) {
  window.customCards.push({
    type: CARD_TYPE,
    name: "周期任务",
    description: "记录与展示周期性任务，支持完成循环与固定排期",
    preview: true,
  });
}
```

- [ ] **Step 4: 运行测试与类型检查确认通过**

Run:

```bash
npm test -- --run src/editor.test.ts src/index.test.ts
npm run typecheck
```

Expected: `3 passed`，类型检查通过。

- [ ] **Step 5: 提交**

```bash
git add frontend/src/editor.ts frontend/src/editor.test.ts \
  frontend/src/index.test.ts frontend/src/index.ts
git commit -m "feat: 添加卡片编辑器与自定义卡片注册

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 8: 构建产物与资源校验

**Files:**
- Create: `tests/test_frontend_asset.py`
- Build: `custom_components/ha_chore/www/ha-chore-card.js`

**Interfaces:**
- Consumes: Task 1–7 的全部前端源码
- Produces: 可被 `frontend.py` 自动加载的单个 ES 模块

- [ ] **Step 1: 写失败测试**

```python
# tests/test_frontend_asset.py
"""校验卡片构建产物已提交且包含关键元素。"""
from pathlib import Path

ASSET = (
    Path(__file__).resolve().parents[1]
    / "custom_components"
    / "ha_chore"
    / "www"
    / "ha-chore-card.js"
)


def test_frontend_asset_is_committed():
    assert ASSET.is_file(), "缺少构建产物，请运行 cd frontend && npm run build"
    content = ASSET.read_text(encoding="utf-8")
    assert len(content) > 1000
    assert "ha-chore-card" in content
    assert "ha-chore-card-editor" in content
    assert "ha_chore/subscribe" in content
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_frontend_asset.py -q`

Expected: FAIL，`缺少构建产物`。

- [ ] **Step 3: 构建**

Run:

```bash
cd frontend
npm run build
```

Expected: 生成 `custom_components/ha_chore/www/ha-chore-card.js`，Vite 退出码 0。

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_frontend_asset.py -q`

Expected: `1 passed`。

- [ ] **Step 5: 提交**

```bash
git add tests/test_frontend_asset.py custom_components/ha_chore/www/ha-chore-card.js
git commit -m "build: 提交卡片构建产物

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 9: README、HACS 清单、CI 与最终验收

**Files:**
- Create: `README.md`
- Create: `hacs.json`
- Create: `.github/workflows/ci.yml`
- Test: 全量验证

**Interfaces:**
- Consumes: 全部后端与前端交付物
- Produces: 可被 HACS 安装、CI 可验证的仓库

- [ ] **Step 1: 编写 README.md**

```markdown
# 周期任务（ha-chore）

Home Assistant 自定义集成：记录与展示周期性家务、维护与缴费任务，附带可增删改查的 Lovelace 卡片。

## 功能

- 两种周期：
  - **按完成时间循环**：下次到期 = 实际完成日期 + 间隔天数（清洁、换滤芯等）。
  - **固定排期**：每 N 天 / 每周 / 每月 / 每年 / 高级 cron，完成不会移动排期（缴费、还款等）。
- 每天在全局检查时刻计算状态，发出到期、提前提醒、逾期提醒事件。
- 每任务一个 `sensor`，另有逾期数量与最近到期聚合传感器。
- 服务与 WebSocket API 支持完整 CRUD、补录完成、撤销完成。
- 卡片：逾期优先排序并高亮、完成二次确认、详情统计与时间线、筛选与分类/标签。

## 安装

### HACS（推荐）

1. HACS → 集成 → 右上角菜单 → 自定义仓库。
2. 填入本仓库地址，类别选择「集成」。
3. 安装后重启 Home Assistant。
4. 设置 → 设备与服务 → 添加集成 → 搜索「周期任务」。

### 手动安装

把 `custom_components/ha_chore` 复制到 Home Assistant 配置目录，重启后添加集成。

## 卡片

集成加载时会自动注册前端资源。添加卡片：

```yaml
type: custom:ha-chore-card
title: 家务
default_filter: all   # all / overdue / today / week
show_summary: true
compact: false        # 隐藏分类文字并压缩行高
```

卡片操作：

- 点击「＋」新建任务；名称输入后可自动推荐图标，也可从 HA 图标库选择。
- 点击行内「✓」打开完成确认，可选择补录日期并预览下次到期。
- 点击行主体打开详情：完成次数、按时率、平均偏差、连续按时、最长逾期、平均间隔与分页历史，可撤销最近一次完成。
- 详情内可编辑或删除任务（删除需二次确认）。
- 顶部筛选：全部 / 逾期 / 今日 / 7 天内；分类与标签以 chips 过滤。

## 实体

| 实体 | 说明 |
|---|---|
| `sensor.<task>` | 每个任务的剩余天数（`days_until_due`），负数表示逾期 |
| `sensor.chore_overdue_count` | 当前逾期任务数 |
| `sensor.chore_next_due` | 最近一个到期日（timestamp） |

## 服务

| 服务 | 说明 |
|---|---|
| `ha_chore.create` | 创建任务 |
| `ha_chore.update` | 更新任务 |
| `ha_chore.delete` | 删除任务 |
| `ha_chore.complete` | 完成（可传 `completed_at` 补录） |
| `ha_chore.undo_complete` | 撤销最近一次完成 |

## 事件

| 事件 | 触发时机 |
|---|---|
| `ha_chore_task_due` | 任务当天到期 |
| `ha_chore_task_reminder` | 距到期 N 天（按任务或全局提醒配置） |
| `ha_chore_task_overdue` | 逾期 N 天；同一天多个阈值合并为一次 |
| `ha_chore_task_completed` | 任务完成 |

`blueprints/automation/ha_chore_notification.yaml` 提供开箱即用的通知自动化。

## 选项

设置 → 设备与服务 → 周期任务 → 配置：每日检查时刻、默认真前/逾期提醒天数、历史保留条数、启动补偿等。

## 开发

```bash
python -m pip install -r requirements_test.txt
python -m pytest -q
ruff check custom_components tests

cd frontend
npm ci
npm test
npm run typecheck
npm run build
```

构建产物 `custom_components/ha_chore/www/ha-chore-card.js` 需要随源码一起提交。
```

- [ ] **Step 2: 编写 hacs.json**

```json
{
  "name": "周期任务",
  "render_readme": true,
  "homeassistant": "2026.10.0"
}
```

- [ ] **Step 3: 编写 CI**

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
  pull_request:

jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.14"
      - name: Install dependencies
        run: python -m pip install -r requirements_test.txt
      - name: Lint
        run: ruff check custom_components tests
      - name: Test
        run: python -m pytest -q

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - name: Install dependencies
        working-directory: frontend
        run: npm ci
      - name: Test
        working-directory: frontend
        run: npm test
      - name: Typecheck
        working-directory: frontend
        run: npm run typecheck
      - name: Build
        working-directory: frontend
        run: npm run build
      - name: Check committed asset is up to date
        run: git diff --exit-code -- custom_components/ha_chore/www/ha-chore-card.js
```

- [ ] **Step 4: 全量验证**

Run:

```bash
python -m pytest -q
ruff check custom_components tests
cd frontend
npm ci
npm test
npm run typecheck
npm run build
cd ..
git status --short
```

Expected:

- 后端测试全部通过。
- `ruff` 输出 `All checks passed!`。
- 前端测试全部通过，类型检查通过，构建成功。
- `git status --short` 只有本次新增的 README、hacs.json、CI 文件（构建产物无 diff）。

- [ ] **Step 5: 提交**

```bash
git add README.md hacs.json .github/workflows/ci.yml
git commit -m "docs: 添加安装说明、HACS 清单与 CI

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

## 完成定义

- 后端计划与前端计划全部任务完成，`python -m pytest -q` 与 `npm test` 全绿。
- 卡片在 300px 宽度下无横向滚动，逾期任务置顶高亮，完成/补录/撤销/编辑/删除均可从卡片完成。
- 固定周期与按完成循环的下次到期预览与后端计算结果一致。
- `custom_components/ha_chore/www/ha-chore-card.js` 已提交，集成加载后卡片可直接使用。
- HACS 安装路径、README 与 CI 可复现。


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

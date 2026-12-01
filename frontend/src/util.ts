// 返回本地时区的日期字符串（YYYY-MM-DD），避免使用 UTC 日期。
export function todayIso(now: Date = new Date()): string {
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

// 将 0..1 的比例格式化为百分比；空值或非法值显示占位符。
export function formatPercent(rate: number | null): string {
  if (rate === null || Number.isNaN(rate)) return "—";
  return `${Math.round(rate * 100)}%`;
}

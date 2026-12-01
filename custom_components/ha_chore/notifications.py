"""事件判定：根据任务状态与提醒配置计算本次应发的事件。"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date

from .models import Notified, Reminders, Task


@dataclass(frozen=True)
class PendingEvent:
    kind: str
    days_before: int | None = None
    days_overdue: int | None = None


def evaluate_notifications(
    task: Task,
    today: date,
    defaults: Reminders,
    *,
    suppress_overdue: bool = False,
) -> tuple[list[PendingEvent], Notified]:
    reminders = task.reminders if task.reminders is not None else defaults
    delta = (task.due_date - today).days
    keys = set(task.notified.keys) if task.notified.cycle == task.due_date else set()
    events: list[PendingEvent] = []

    for days_before in sorted(reminders.before_days, reverse=True):
        key = f"before:{days_before}"
        if delta == days_before and key not in keys:
            events.append(PendingEvent(kind="reminder", days_before=days_before))
            keys.add(key)

    if delta == 0 and "due" not in keys:
        events.append(PendingEvent(kind="due"))
        keys.add("due")

    overdue_days = -delta if delta < 0 else 0
    applicable = [
        offset
        for offset in reminders.overdue_days
        if overdue_days >= offset and f"overdue:{offset}" not in keys
    ]
    if applicable:
        keys.update(f"overdue:{offset}" for offset in applicable)
        if not suppress_overdue:
            events.append(PendingEvent(kind="overdue", days_overdue=overdue_days))

    return events, Notified(cycle=task.due_date, keys=frozenset(keys))

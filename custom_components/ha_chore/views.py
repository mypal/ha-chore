"""卡片与 WebSocket 使用的序列化视图。"""
from __future__ import annotations

from datetime import date

from homeassistant.util import dt as dt_util

from .manager import ChoreManager
from .models import CompletionRecord, Task
from .schedule import days_until_due
from .stats import Stats, compute_stats


def _status(remaining: int) -> str:
    if remaining < 0:
        return "overdue"
    if remaining == 0:
        return "due_today"
    return "ok"


def task_summary(task: Task, today: date) -> dict:
    remaining = days_until_due(task.due_date, today)
    return {
        "task_id": task.id,
        "name": task.name,
        "icon": task.icon,
        "category": task.category,
        "tags": list(task.tags),
        "due_date": task.due_date.isoformat(),
        "days_until_due": remaining,
        "status": _status(remaining),
        "recurrence": task.recurrence.to_dict(),
        "recurrence_summary": task.recurrence.summary,
        "last_completed_at": (
            task.last_completed_at.isoformat() if task.last_completed_at else None
        ),
        "reminders": (
            task.reminders.to_dict()
            if task.reminders is not None
            else {"before_days": None, "overdue_days": None}
        ),
    }


def stats_dict(stats: Stats) -> dict:
    return {
        "total": stats.total,
        "on_time_rate": stats.on_time_rate,
        "avg_deviation": stats.avg_deviation,
        "current_streak": stats.current_streak,
        "max_overdue": stats.max_overdue,
        "avg_interval": stats.avg_interval,
        "last_completed_at": (
            stats.last_completed_at.isoformat() if stats.last_completed_at else None
        ),
    }


def history_dict(record: CompletionRecord) -> dict:
    return {
        "id": record.id,
        "completed_at": record.completed_at.isoformat(),
        "logged_at": record.logged_at.isoformat(),
        "due_date_at_completion": record.due_date_at_completion.isoformat(),
        "deviation_days": record.deviation_days,
        "retroactive": record.retroactive,
    }


def snapshot(manager: ChoreManager, today: date) -> dict:
    return {
        "tasks": [task_summary(task, today) for task in manager.tasks.values()],
        "server_date": today.isoformat(),
    }


def task_detail(task: Task, offset: int, limit: int) -> dict:
    history = task.history[::-1]
    page = history[offset : offset + limit]
    return {
        # 使用 HA 本地时区取“今天”，与全局约束保持一致。
        "task": task_summary(task, dt_util.now().date()),
        "stats": stats_dict(compute_stats(task.history)),
        "history": [history_dict(record) for record in page],
        "history_total": len(history),
    }

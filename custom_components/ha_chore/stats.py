"""由完成历史推导统计指标。"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from typing import Sequence

from .models import CompletionRecord


@dataclass(frozen=True)
class Stats:
    total: int
    on_time_rate: float | None
    avg_deviation: float | None
    current_streak: int
    max_overdue: int | None
    avg_interval: float | None
    last_completed_at: date | None


def compute_stats(history: Sequence[CompletionRecord]) -> Stats:
    total = len(history)
    if total == 0:
        return Stats(0, None, None, 0, None, None, None)

    on_time = sum(1 for record in history if record.deviation_days <= 0)
    avg_deviation = round(sum(record.deviation_days for record in history) / total, 1)

    streak = 0
    for record in reversed(history):
        if record.deviation_days > 0:
            break
        streak += 1

    overdue_values = [record.deviation_days for record in history if record.deviation_days > 0]
    max_overdue = max(overdue_values) if overdue_values else None

    dates = sorted(record.completed_at for record in history)
    avg_interval = (
        round((dates[-1] - dates[0]).days / (len(dates) - 1), 1) if len(dates) >= 2 else None
    )

    return Stats(
        total=total,
        on_time_rate=round(on_time / total, 3),
        avg_deviation=avg_deviation,
        current_streak=streak,
        max_overdue=max_overdue,
        avg_interval=avg_interval,
        last_completed_at=dates[-1],
    )

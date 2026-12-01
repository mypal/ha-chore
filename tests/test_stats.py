from datetime import date, datetime, timezone

from custom_components.ha_chore.models import CompletionRecord
from custom_components.ha_chore.stats import compute_stats

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


def record(completed_at: date, deviation: int) -> CompletionRecord:
    return CompletionRecord(
        id=f"r-{completed_at.isoformat()}",
        completed_at=completed_at,
        logged_at=NOW,
        due_date_at_completion=completed_at,
        deviation_days=deviation,
        retroactive=False,
        prev_due_date=completed_at,
        prev_last_completed_at=None,
    )


def test_empty_history():
    stats = compute_stats([])
    assert stats.total == 0
    assert stats.on_time_rate is None
    assert stats.avg_deviation is None
    assert stats.current_streak == 0
    assert stats.max_overdue is None
    assert stats.avg_interval is None
    assert stats.last_completed_at is None


def test_stats_values():
    history = [
        record(date(2025, 9, 1), 0),
        record(date(2025, 10, 1), -2),
        record(date(2025, 11, 1), 5),
        record(date(2025, 12, 1), -1),
    ]
    stats = compute_stats(history)
    assert stats.total == 4
    assert stats.on_time_rate == 0.75
    assert stats.avg_deviation == 0.5
    assert stats.current_streak == 1
    assert stats.max_overdue == 5
    assert stats.avg_interval == 30.3
    assert stats.last_completed_at == date(2025, 12, 1)


def test_current_streak_counts_from_latest():
    history = [
        record(date(2025, 10, 1), 1),
        record(date(2025, 11, 1), 0),
        record(date(2025, 12, 1), -3),
        record(date(2025, 12, 8), -1),
    ]
    assert compute_stats(history).current_streak == 3


def test_current_streak_uses_latest_completed_at_not_list_order():
    # 补录会把较早日期 append 到尾部，连续按时必须按 completed_at 判定最近一条。
    history = [
        record(date(2025, 12, 1), -1),
        record(date(2025, 11, 1), 5),
    ]
    assert compute_stats(history).current_streak == 1

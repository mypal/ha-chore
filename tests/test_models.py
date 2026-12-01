from datetime import date, datetime, timezone

import pytest

from custom_components.ha_chore.models import (
    CompletionRecord,
    ModelError,
    Notified,
    Recurrence,
    Reminders,
    Task,
)

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


def make_task(**overrides):
    data = {
        "id": "t1",
        "name": "拖地",
        "icon": "mdi:broom",
        "category": "家务",
        "tags": ["周末"],
        "recurrence": {"type": "after_completion", "interval_days": 7},
        "due_date": "2026-12-08",
        "last_completed_at": "2026-12-01",
        "reminders": None,
        "notified": {"cycle": "2026-12-08", "keys": []},
        "created_at": NOW.isoformat(),
        "updated_at": NOW.isoformat(),
        "history": [],
    }
    data.update(overrides)
    return data


def test_task_round_trip():
    task = Task.from_dict(make_task())
    assert task.due_date == date(2026, 12, 8)
    assert task.recurrence.interval_days == 7
    assert Task.from_dict(task.to_dict()) == task


def test_recurrence_validation():
    with pytest.raises(ModelError):
        Recurrence.from_dict({"type": "fixed"})
    with pytest.raises(ModelError):
        Recurrence.from_dict({"type": "fixed", "preset": "monthly", "cron": "0 0 1 * *"})
    with pytest.raises(ModelError):
        Recurrence.from_dict({"type": "after_completion", "interval_days": 0})
    with pytest.raises(ModelError):
        Recurrence.from_dict({"type": "fixed", "preset": "weekly", "weekdays": []})
    with pytest.raises(ModelError):
        Recurrence.from_dict({"type": "fixed", "preset": "yearly", "month": 2, "day": 30})


def test_recurrence_summaries():
    assert Recurrence.from_dict({"type": "after_completion", "interval_days": 90}).summary == "每 90 天（按完成时间）"
    assert Recurrence.from_dict({"type": "fixed", "preset": "monthly", "day_of_month": 1}).summary == "每月 1 日"
    assert Recurrence.from_dict({"type": "fixed", "preset": "weekly", "weekdays": [1, 4]}).summary == "每周一、四"


def test_reminders_null_vs_empty():
    task = Task.from_dict(make_task(reminders={"before_days": [7], "overdue_days": []}))
    assert task.reminders == Reminders(before_days=(7,), overdue_days=())
    assert Task.from_dict(make_task(reminders=None)).reminders is None
    assert Reminders.from_dict({"before_days": [3, 1, 3], "overdue_days": [1]}) == Reminders((1, 3), (1,))


def test_completion_record_round_trip():
    record = CompletionRecord(
        id="r1",
        completed_at=date(2026, 12, 1),
        logged_at=NOW,
        due_date_at_completion=date(2026, 11, 30),
        deviation_days=1,
        retroactive=False,
        prev_due_date=date(2026, 11, 30),
        prev_last_completed_at=date(2026, 11, 1),
    )
    assert CompletionRecord.from_dict(record.to_dict()) == record


def test_notified_helpers():
    notified = Notified.from_dict({"cycle": "2026-12-08", "keys": ["due", "before:1"]})
    assert notified.cycle == date(2026, 12, 8)
    assert notified.keys == frozenset({"due", "before:1"})
    assert notified.to_dict()["keys"] == ["before:1", "due"]

from datetime import date, datetime, timezone

from custom_components.ha_chore.models import CompletionRecord, Notified, Recurrence, Task
from custom_components.ha_chore.views import snapshot, task_detail, task_summary

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


def make_task() -> Task:
    return Task(
        id="t1",
        name="拖地",
        icon="mdi:broom",
        category="家务",
        tags=["周末"],
        recurrence=Recurrence(type="after_completion", interval_days=7),
        due_date=date(2026, 12, 8),
        last_completed_at=date(2026, 12, 1),
        reminders=None,
        notified=Notified(cycle=date(2026, 12, 8)),
        created_at=NOW,
        updated_at=NOW,
        history=[
            CompletionRecord(
                id="r1",
                completed_at=date(2026, 12, 1),
                logged_at=NOW,
                due_date_at_completion=date(2026, 12, 8),
                deviation_days=-7,
                retroactive=False,
                prev_due_date=date(2026, 12, 8),
                prev_last_completed_at=None,
            )
        ],
    )


def test_task_summary():
    summary = task_summary(make_task(), date(2026, 12, 1))
    assert summary["task_id"] == "t1"
    assert summary["days_until_due"] == 7
    assert summary["status"] == "ok"
    assert summary["recurrence"] == {"type": "after_completion", "interval_days": 7}


def test_task_detail_includes_stats_and_history():
    detail = task_detail(make_task(), 0, 20)
    assert detail["stats"]["total"] == 1
    assert detail["stats"]["current_streak"] == 1
    assert detail["history_total"] == 1
    assert detail["history"][0]["deviation_days"] == -7


def test_snapshot():
    class Manager:
        tasks = {"t1": make_task()}

    data = snapshot(Manager(), date(2026, 12, 1))
    assert data["server_date"] == "2026-12-01"
    assert data["tasks"][0]["name"] == "拖地"

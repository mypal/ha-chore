from datetime import date, datetime, timezone

from custom_components.ha_chore.models import Notified, Recurrence, Reminders, Task
from custom_components.ha_chore.notifications import evaluate_notifications

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


def make_task(due: date, reminders: Reminders | None = None, notified: Notified | None = None) -> Task:
    return Task(
        id="t1",
        name="拖地",
        icon="mdi:broom",
        category=None,
        tags=[],
        recurrence=Recurrence(type="after_completion", interval_days=7),
        due_date=due,
        last_completed_at=None,
        reminders=reminders,
        notified=notified or Notified(cycle=due),
        created_at=NOW,
        updated_at=NOW,
    )


def test_before_due_and_overdue():
    task = make_task(date(2026, 12, 8), Reminders(before_days=(1, 7), overdue_days=(1,)))
    events, _ = evaluate_notifications(task, date(2026, 12, 7), Reminders())
    assert [(event.kind, event.days_before) for event in events] == [("reminder", 1)]

    events, _ = evaluate_notifications(task, date(2026, 12, 8), Reminders())
    assert [event.kind for event in events] == ["due"]

    events, _ = evaluate_notifications(task, date(2026, 12, 9), Reminders())
    assert [(event.kind, event.days_overdue) for event in events] == [("overdue", 1)]


def test_before_only_fires_on_exact_day():
    task = make_task(date(2026, 12, 8), Reminders(before_days=(1,), overdue_days=()))
    events, _ = evaluate_notifications(task, date(2026, 12, 6), Reminders())
    assert events == []


def test_overdue_collapses_and_marks_all_offsets():
    task = make_task(date(2026, 12, 1), Reminders(before_days=(), overdue_days=(1, 3)))
    events, notified = evaluate_notifications(task, date(2026, 12, 6), Reminders())
    assert len(events) == 1
    assert events[0].days_overdue == 5
    assert notified.keys == frozenset({"overdue:1", "overdue:3"})


def test_dedupe_within_same_cycle():
    task = make_task(date(2026, 12, 8), Reminders(before_days=(1,), overdue_days=()))
    events, notified = evaluate_notifications(task, date(2026, 12, 7), Reminders())
    assert len(events) == 1
    task.notified = notified
    events, _ = evaluate_notifications(task, date(2026, 12, 7), Reminders())
    assert events == []


def test_cycle_change_resets_keys():
    task = make_task(
        date(2026, 12, 8),
        Reminders(before_days=(), overdue_days=()),
        Notified(cycle=date(2026, 12, 1), keys=frozenset({"due"})),
    )
    events, notified = evaluate_notifications(task, date(2026, 12, 8), Reminders())
    assert [event.kind for event in events] == ["due"]
    assert notified.cycle == date(2026, 12, 8)


def test_suppress_overdue_marks_without_firing():
    task = make_task(date(2026, 12, 1), Reminders(before_days=(), overdue_days=(1,)))
    events, notified = evaluate_notifications(
        task, date(2026, 12, 3), Reminders(), suppress_overdue=True
    )
    assert events == []
    assert notified.keys == frozenset({"overdue:1"})


def test_null_reminders_inherit_defaults():
    task = make_task(date(2026, 12, 8), None)
    events, _ = evaluate_notifications(
        task, date(2026, 12, 7), Reminders(before_days=(1,), overdue_days=())
    )
    assert [event.kind for event in events] == ["reminder"]

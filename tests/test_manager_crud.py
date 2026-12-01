from datetime import date, datetime, timezone

import pytest

from custom_components.ha_chore.manager import ChoreManager, TaskNotFoundError, ValidationError
from custom_components.ha_chore.models import Recurrence, Reminders

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


def make_manager() -> ChoreManager:
    return ChoreManager({}, Reminders(before_days=(7, 1), overdue_days=(1,)))


async def test_create_after_completion_defaults_to_today():
    manager = make_manager()
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=NOW,
    )
    assert task.last_completed_at == date(2026, 12, 1)
    assert task.due_date == date(2026, 12, 8)
    assert task.notified.cycle == task.due_date


async def test_create_after_completion_with_past_baseline():
    manager = make_manager()
    task = await manager.async_create(
        name="换滤芯",
        icon="mdi:water-filter",
        recurrence={"type": "after_completion", "interval_days": 90},
        last_completed_at="2026-09-21",
        now=NOW,
    )
    assert task.due_date == date(2026, 12, 20)


async def test_create_fixed_monthly_and_explicit_due():
    manager = make_manager()
    task = await manager.async_create(
        name="还信用卡",
        icon="mdi:credit-card",
        recurrence={"type": "fixed", "preset": "monthly", "day_of_month": 1},
        now=NOW,
    )
    assert task.due_date == date(2026, 12, 1)

    override = await manager.async_create(
        name="体检",
        icon="mdi:stethoscope",
        recurrence={"type": "fixed", "preset": "monthly", "day_of_month": 15},
        due_date="2027-01-20",
        now=NOW,
    )
    assert override.due_date == date(2027, 1, 20)


async def test_create_rejects_future_baseline():
    manager = make_manager()
    with pytest.raises(ValidationError):
        await manager.async_create(
            name="拖地",
            icon="mdi:broom",
            recurrence={"type": "after_completion", "interval_days": 7},
            last_completed_at="2026-12-02",
            now=NOW,
        )


async def test_update_metadata_does_not_change_due():
    manager = make_manager()
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=NOW,
    )
    updated = await manager.async_update(
        task.id,
        name="拖地（客厅）",
        category="家务",
        tags=["周末", "家务"],
        reminders=Reminders(before_days=(3,), overdue_days=()),
        now=NOW,
    )
    assert updated.due_date == task.due_date
    assert updated.name == "拖地（客厅）"
    assert updated.tags == ["周末", "家务"]
    assert updated.reminders == Reminders(before_days=(3,), overdue_days=())


async def test_update_recurrence_recomputes_due():
    manager = make_manager()
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        last_completed_at="2026-11-20",
        now=NOW,
    )
    assert task.due_date == date(2026, 11, 27)
    updated = await manager.async_update(
        task.id,
        recurrence=Recurrence.from_dict({"type": "after_completion", "interval_days": 14}),
        now=NOW,
    )
    assert updated.due_date == date(2026, 12, 4)


async def test_update_explicit_due_wins_and_resets_notified():
    manager = make_manager()
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=NOW,
    )
    updated = await manager.async_update(task.id, due_date="2027-01-01", now=NOW)
    assert updated.due_date == date(2027, 1, 1)
    assert updated.notified.cycle == date(2027, 1, 1)
    assert updated.notified.keys == frozenset()


async def test_delete_and_listener():
    manager = make_manager()
    calls = []
    manager.add_listener(lambda: calls.append("changed"))
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=NOW,
    )
    await manager.async_delete(task.id)
    assert manager.list_tasks() == []
    assert calls == ["changed", "changed"]
    with pytest.raises(TaskNotFoundError):
        manager.get(task.id)

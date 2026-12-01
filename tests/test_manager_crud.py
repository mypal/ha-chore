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


async def test_create_rejects_blank_name_and_icon():
    manager = make_manager()
    with pytest.raises(ValidationError):
        await manager.async_create(
            name="   ",
            icon="mdi:broom",
            recurrence={"type": "after_completion", "interval_days": 7},
            now=NOW,
        )
    with pytest.raises(ValidationError):
        await manager.async_create(
            name="拖地",
            icon="",
            recurrence={"type": "after_completion", "interval_days": 7},
            now=NOW,
        )


async def test_create_rejects_non_string_name_and_icon():
    manager = make_manager()
    with pytest.raises(ValidationError):
        await manager.async_create(
            name=123,  # type: ignore[arg-type]
            icon="mdi:broom",
            recurrence={"type": "after_completion", "interval_days": 7},
            now=NOW,
        )
    with pytest.raises(ValidationError):
        await manager.async_create(
            name="拖地",
            icon=None,  # type: ignore[arg-type]
            recurrence={"type": "after_completion", "interval_days": 7},
            now=NOW,
        )


async def test_create_rejects_invalid_recurrence():
    manager = make_manager()
    with pytest.raises(ValidationError):
        await manager.async_create(
            name="拖地",
            icon="mdi:broom",
            recurrence="not-a-recurrence",  # type: ignore[arg-type]
            now=NOW,
        )
    with pytest.raises(ValidationError):
        await manager.async_create(
            name="拖地",
            icon="mdi:broom",
            recurrence={"type": "unknown"},
            now=NOW,
        )


async def test_create_normalizes_tags():
    manager = make_manager()
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        tags=[" 周末 ", "", "周末", " 家务 "],
        now=NOW,
    )
    assert task.tags == ["周末", "家务"]


async def test_create_after_completion_with_explicit_due_keeps_today_baseline():
    manager = make_manager()
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        due_date="2027-01-01",
        now=NOW,
    )
    assert task.due_date == date(2027, 1, 1)
    assert task.last_completed_at == date(2026, 12, 1)
    assert task.notified.cycle == date(2027, 1, 1)


async def test_delete_missing_task_raises():
    manager = make_manager()
    with pytest.raises(TaskNotFoundError):
        await manager.async_delete("missing")


async def test_remove_listener_stops_notifications():
    manager = make_manager()
    calls = []
    remove = manager.add_listener(lambda: calls.append("changed"))
    await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=NOW,
    )
    assert calls == ["changed"]
    remove()
    await manager.async_create(
        name="洗碗",
        icon="mdi:dishwasher",
        recurrence={"type": "after_completion", "interval_days": 3},
        now=NOW,
    )
    assert calls == ["changed"]


async def test_resolve_reminders_falls_back_to_defaults():
    manager = make_manager()
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=NOW,
    )
    assert task.reminders is None
    assert manager.resolve_reminders(task) == manager.defaults

    custom = await manager.async_create(
        name="洗碗",
        icon="mdi:dishwasher",
        recurrence={"type": "after_completion", "interval_days": 3},
        reminders=Reminders(before_days=(2,), overdue_days=()),
        now=NOW,
    )
    assert manager.resolve_reminders(custom) == Reminders(before_days=(2,), overdue_days=())


async def test_update_switch_to_fixed_recomputes_due():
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
        recurrence={"type": "fixed", "preset": "monthly", "day_of_month": 15},
        now=NOW,
    )
    assert updated.due_date == date(2026, 12, 15)


async def test_update_invalid_input_does_not_mutate_task():
    manager = make_manager()
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=NOW,
    )
    with pytest.raises(ValidationError):
        await manager.async_update(
            task.id,
            name="新名字",
            recurrence={"type": "bogus"},
            now=NOW,
        )
    assert task.name == "拖地"
    assert task.recurrence.type == "after_completion"
    assert task.updated_at == NOW

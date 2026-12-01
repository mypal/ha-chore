from datetime import date, datetime, timezone

import pytest

from custom_components.ha_chore.manager import ChoreManager, ValidationError
from custom_components.ha_chore.models import Reminders

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


def make_manager(history_limit: int = 0) -> ChoreManager:
    return ChoreManager({}, Reminders(before_days=(7, 1), overdue_days=(1,)), history_limit)


async def make_after_completion(manager, now=NOW):
    return await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=now,
    )


async def make_monthly(manager, now):
    return await manager.async_create(
        name="还信用卡",
        icon="mdi:credit-card",
        recurrence={"type": "fixed", "preset": "monthly", "day_of_month": 1},
        now=now,
    )


async def test_complete_early_recomputes_from_completion():
    manager = make_manager()
    task = await make_after_completion(manager)
    updated = await manager.async_complete(
        task.id, now=datetime(2026, 12, 5, 9, 0, tzinfo=timezone.utc)
    )
    record = updated.history[-1]
    assert updated.due_date == date(2026, 12, 12)
    assert updated.last_completed_at == date(2026, 12, 5)
    assert record.deviation_days == -3
    assert record.retroactive is False


async def test_complete_late_recomputes_from_completion():
    manager = make_manager()
    task = await make_after_completion(manager)
    updated = await manager.async_complete(
        task.id, now=datetime(2026, 12, 10, 9, 0, tzinfo=timezone.utc)
    )
    assert updated.due_date == date(2026, 12, 17)
    assert updated.history[-1].deviation_days == 2


async def test_fixed_completed_early_keeps_schedule():
    manager = make_manager()
    task = await make_monthly(manager, datetime(2026, 11, 28, 9, 0, tzinfo=timezone.utc))
    assert task.due_date == date(2026, 12, 1)
    updated = await manager.async_complete(
        task.id, now=datetime(2026, 11, 28, 9, 0, tzinfo=timezone.utc)
    )
    assert updated.due_date == date(2027, 1, 1)
    assert updated.history[-1].deviation_days == -3


async def test_fixed_overdue_multiple_periods_skips_to_next_future():
    manager = make_manager()
    task = await make_monthly(manager, datetime(2026, 10, 1, 9, 0, tzinfo=timezone.utc))
    assert task.due_date == date(2026, 10, 1)
    updated = await manager.async_complete(
        task.id, now=datetime(2026, 12, 3, 9, 0, tzinfo=timezone.utc)
    )
    assert updated.due_date == date(2027, 1, 1)
    assert updated.history[-1].deviation_days == 63


async def test_retroactive_completion_and_future_rejection():
    manager = make_manager()
    task = await make_after_completion(manager)
    updated = await manager.async_complete(
        task.id,
        completed_at="2026-12-02",
        now=datetime(2026, 12, 10, 9, 0, tzinfo=timezone.utc),
    )
    assert updated.history[-1].retroactive is True
    assert updated.due_date == date(2026, 12, 9)

    with pytest.raises(ValidationError):
        await manager.async_complete(
            task.id,
            completed_at="2026-12-11",
            now=datetime(2026, 12, 10, 9, 0, tzinfo=timezone.utc),
        )


async def test_retroactive_rejects_before_last_completion():
    manager = make_manager()
    task = await manager.async_create(
        name="换滤芯",
        icon="mdi:water-filter",
        recurrence={"type": "after_completion", "interval_days": 90},
        last_completed_at="2026-11-20",
        now=NOW,
    )
    with pytest.raises(ValidationError):
        await manager.async_complete(
            task.id,
            completed_at="2026-11-19",
            now=datetime(2026, 12, 5, 9, 0, tzinfo=timezone.utc),
        )


async def test_undo_restores_previous_state():
    manager = make_manager()
    task = await make_after_completion(manager)
    original_due = task.due_date
    original_last = task.last_completed_at
    await manager.async_complete(task.id, now=datetime(2026, 12, 5, 9, 0, tzinfo=timezone.utc))
    restored = await manager.async_undo_complete(
        task.id, now=datetime(2026, 12, 5, 10, 0, tzinfo=timezone.utc)
    )
    assert restored.due_date == original_due
    assert restored.last_completed_at == original_last
    assert restored.history == []


async def test_undo_without_history_raises():
    manager = make_manager()
    task = await make_after_completion(manager)
    with pytest.raises(ValidationError):
        await manager.async_undo_complete(task.id)


async def test_history_limit_prunes_oldest():
    manager = make_manager(history_limit=2)
    task = await make_after_completion(manager)
    await manager.async_complete(task.id, now=datetime(2026, 12, 1, 10, 0, tzinfo=timezone.utc))
    await manager.async_complete(task.id, now=datetime(2026, 12, 2, 10, 0, tzinfo=timezone.utc))
    await manager.async_complete(task.id, now=datetime(2026, 12, 3, 10, 0, tzinfo=timezone.utc))
    assert len(task.history) == 2
    assert [record.completed_at for record in task.history] == [
        date(2026, 12, 2),
        date(2026, 12, 3),
    ]


async def test_preview_complete_does_not_mutate():
    manager = make_manager()
    task = await make_after_completion(manager)
    preview = manager.preview_complete(
        task.id,
        completed_at="2026-12-05",
        now=datetime(2026, 12, 5, 9, 0, tzinfo=timezone.utc),
    )
    assert preview == date(2026, 12, 12)
    assert task.due_date == date(2026, 12, 8)
    assert task.history == []


def test_preview_schedule_without_task():
    manager = make_manager()
    now = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)
    assert manager.preview_schedule(
        {"type": "after_completion", "interval_days": 7},
        last_completed_at="2026-12-01",
        now=now,
    ) == date(2026, 12, 8)
    assert manager.preview_schedule(
        {"type": "fixed", "preset": "monthly", "day_of_month": 5},
        now=now,
    ) == date(2026, 12, 5)


async def test_preview_complete_rejects_before_last_completion():
    manager = make_manager()
    task = await manager.async_create(
        name="换滤芯",
        icon="mdi:water-filter",
        recurrence={"type": "after_completion", "interval_days": 90},
        last_completed_at="2026-11-20",
        now=NOW,
    )
    with pytest.raises(ValidationError):
        manager.preview_complete(
            task.id,
            completed_at="2026-11-19",
            now=datetime(2026, 12, 5, 9, 0, tzinfo=timezone.utc),
        )


async def test_complete_and_preview_reject_same_invalid_input():
    manager = make_manager()
    task = await manager.async_create(
        name="换滤芯",
        icon="mdi:water-filter",
        recurrence={"type": "after_completion", "interval_days": 90},
        last_completed_at="2026-11-20",
        now=NOW,
    )
    now = datetime(2026, 12, 5, 9, 0, tzinfo=timezone.utc)
    with pytest.raises(ValidationError):
        manager.preview_complete(task.id, completed_at="2026-11-19", now=now)
    with pytest.raises(ValidationError):
        await manager.async_complete(task.id, completed_at="2026-11-19", now=now)
    assert task.history == []


def test_preview_schedule_rejects_invalid_input():
    manager = make_manager()
    now = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)
    with pytest.raises(ValidationError):
        manager.preview_schedule({"type": "unknown"}, now=now)
    with pytest.raises(ValidationError):
        manager.preview_schedule("not-a-recurrence", now=now)  # type: ignore[arg-type]

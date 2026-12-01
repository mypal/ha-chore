from datetime import date, datetime, timezone

import pytest
from homeassistant.exceptions import ServiceValidationError

from custom_components.ha_chore.const import DOMAIN
from custom_components.ha_chore.coordinator import ChoreCoordinator
from custom_components.ha_chore.manager import ChoreManager
from custom_components.ha_chore.models import Reminders
from custom_components.ha_chore.services import async_register
from custom_components.ha_chore.settings import Settings
from custom_components.ha_chore.store import ChoreStore

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


async def make_coordinator(hass):
    manager = ChoreManager({}, Reminders(before_days=(7, 1), overdue_days=(1,)))
    settings = Settings(9, 0, (1, 7), (1,), 0, True)
    coordinator = ChoreCoordinator(hass, ChoreStore(hass), manager, settings)
    hass.data[DOMAIN] = coordinator
    async_register(hass)
    return coordinator


async def test_create_and_complete(hass):
    await make_coordinator(hass)
    result = await hass.services.async_call(
        DOMAIN,
        "create",
        {
            "name": "拖地",
            "recurrence": {"type": "after_completion", "interval_days": 7},
            "last_completed_at": "2026-11-24",
        },
        blocking=True,
        return_response=True,
    )
    task = result["task"]
    assert task["icon"].startswith("mdi:")
    assert task["due_date"] == "2026-12-01"

    result = await hass.services.async_call(
        DOMAIN,
        "complete",
        {"task_id": task["id"], "completed_at": "2026-12-01"},
        blocking=True,
        return_response=True,
    )
    assert result["task"]["due_date"] == "2026-12-08"


async def test_delete_and_undo(hass):
    await make_coordinator(hass)
    created = await hass.services.async_call(
        DOMAIN,
        "create",
        {"name": "拖地", "recurrence": {"type": "after_completion", "interval_days": 7}},
        blocking=True,
        return_response=True,
    )
    task_id = created["task"]["id"]

    completed = await hass.services.async_call(
        DOMAIN,
        "complete",
        {"task_id": task_id},
        blocking=True,
        return_response=True,
    )
    assert completed["task"]["history"]
    undone = await hass.services.async_call(
        DOMAIN,
        "undo_complete",
        {"task_id": task_id},
        blocking=True,
        return_response=True,
    )
    assert undone["task"]["history"] == []

    deleted = await hass.services.async_call(
        DOMAIN, "delete", {"task_id": task_id}, blocking=True, return_response=True
    )
    assert deleted == {"deleted": task_id}


async def test_invalid_recurrence_rejected(hass):
    await make_coordinator(hass)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN,
            "create",
            {"name": "拖地", "recurrence": {"type": "unknown"}},
            blocking=True,
            return_response=True,
        )


async def test_missing_task_raises(hass):
    await make_coordinator(hass)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "delete", {"task_id": "missing"}, blocking=True, return_response=True
        )

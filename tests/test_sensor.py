from datetime import UTC, date, datetime, time

from freezegun import freeze_time
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ha_chore.const import DOMAIN
from custom_components.ha_chore.coordinator import ChoreCoordinator
from custom_components.ha_chore.manager import ChoreManager
from custom_components.ha_chore.models import Reminders
from custom_components.ha_chore.sensor import (
    ChoreNextDueSensor,
    ChoreOverdueCountSensor,
    ChoreTaskSensor,
    async_setup_entry,
)
from custom_components.ha_chore.settings import Settings
from custom_components.ha_chore.store import ChoreStore

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=UTC)


async def make_coordinator(hass):
    manager = ChoreManager({}, Reminders(before_days=(7, 1), overdue_days=(1,)))
    settings = Settings(9, 0, (1, 7), (1,), 0, True)
    return ChoreCoordinator(hass, ChoreStore(hass), manager, settings)


async def test_task_sensor_state_and_attributes(hass):
    coordinator = await make_coordinator(hass)
    task = await coordinator.manager.async_create(
        name="拖地",
        icon="mdi:broom",
        category="家务",
        tags=["周末"],
        recurrence={"type": "after_completion", "interval_days": 7},
        due_date="2026-12-08",
        now=NOW,
    )
    sensor = ChoreTaskSensor(coordinator, "entry", task.id)
    with freeze_time("2026-12-01 09:00:00+00:00"):
        assert sensor.native_value == 7
        attributes = sensor.extra_state_attributes
    assert attributes["task_id"] == task.id
    assert attributes["due_date"] == "2026-12-08"
    assert attributes["status"] == "ok"
    assert attributes["category"] == "家务"
    assert attributes["tags"] == ["周末"]


async def test_task_sensor_overdue_status(hass):
    coordinator = await make_coordinator(hass)
    task = await coordinator.manager.async_create(
        name="还信用卡",
        icon="mdi:credit-card",
        recurrence={"type": "fixed", "preset": "monthly", "day_of_month": 1},
        due_date="2026-11-01",
        now=NOW,
    )
    sensor = ChoreTaskSensor(coordinator, "entry", task.id)
    with freeze_time("2026-12-01 09:00:00+00:00"):
        assert sensor.native_value == -30
        assert sensor.extra_state_attributes["status"] == "overdue"


async def test_task_sensor_entity_id_uses_task_name(hass):
    coordinator = await make_coordinator(hass)
    task = await coordinator.manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        due_date="2026-12-08",
        now=NOW,
    )
    sensor = ChoreTaskSensor(coordinator, "entry", task.id)
    assert sensor.entity_id == "sensor.tuo_di"


async def test_aggregate_sensors(hass):
    coordinator = await make_coordinator(hass)
    await coordinator.manager.async_create(
        name="还信用卡",
        icon="mdi:credit-card",
        recurrence={"type": "fixed", "preset": "monthly", "day_of_month": 1},
        due_date="2026-11-01",
        now=NOW,
    )
    await coordinator.manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        due_date="2026-12-08",
        now=NOW,
    )
    with freeze_time("2026-12-01 09:00:00+00:00"):
        overdue = ChoreOverdueCountSensor(coordinator, "entry")
        next_due = ChoreNextDueSensor(coordinator, "entry")
        assert overdue.entity_id == "sensor.chore_overdue_count"
        assert next_due.entity_id == "sensor.chore_next_due"
        assert overdue.native_value == 1
        assert overdue.extra_state_attributes["tasks"][0]["name"] == "还信用卡"
        assert next_due.native_value == dt_util.start_of_local_day(
            datetime.combine(date(2026, 11, 1), time.min)
        )


async def test_delete_task_removes_registry_entry(hass):
    coordinator = await make_coordinator(hass)
    hass.data[DOMAIN] = coordinator
    entry = MockConfigEntry(domain=DOMAIN)
    registry = er.async_get(hass)
    added: dict[str, ChoreTaskSensor] = {}

    def add_entities(entities, update_before_add=False):
        # 轻量模拟实体平台：把实体登记进注册表并回填 entity_id。
        for entity in entities:
            entity.hass = hass
            registry_entry = registry.async_get_or_create(
                "sensor",
                DOMAIN,
                entity.unique_id,
                suggested_object_id=entity.unique_id,
            )
            entity.entity_id = registry_entry.entity_id
            added[entity.unique_id] = entity

    task = await coordinator.manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        due_date="2026-12-08",
        now=NOW,
    )

    await async_setup_entry(hass, entry, add_entities)

    entity_id = added[task.id].entity_id
    assert registry.async_get(entity_id) is not None

    await coordinator.manager.async_delete(task.id)

    assert registry.async_get(entity_id) is None

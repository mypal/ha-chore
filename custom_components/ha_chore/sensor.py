"""每任务 sensor 与汇总 sensor。"""
from __future__ import annotations

from datetime import datetime, time

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import dt as dt_util
from homeassistant.util import slugify

from .const import DOMAIN
from .coordinator import ChoreCoordinator
from .models import Task
from .schedule import days_until_due


def _device_info(entry_id: str) -> DeviceInfo:
    return DeviceInfo(
        identifiers={(DOMAIN, entry_id)},
        name="周期任务",
        manufacturer="ha_chore",
        model="周期任务",
    )


def _remove_entity(entity: ChoreTaskSensor) -> None:
    """从实体注册表移除已删除任务对应的实体。

    ``Entity.async_remove()`` 在存在有效注册表条目时只会把状态置为
    unavailable，注册表条目会长期残留。这里直接删除注册表条目，实体会通过
    ``_async_registry_updated`` 自行完成状态移除。
    """
    entity_id = entity.entity_id
    entity_hass = entity.hass
    if entity_id is None or entity_hass is None:
        # 实体尚未完成 add，既无状态也无注册表条目，无需处理。
        return
    registry = er.async_get(entity_hass)
    if registry.async_get(entity_id) is None:
        # 注册表条目已不存在，交给实体自身清理残留状态即可。
        entity_hass.async_create_task(entity.async_remove())
        return
    registry.async_remove(entity_id)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    coordinator: ChoreCoordinator = hass.data[DOMAIN]
    manager = coordinator.manager
    known: dict[str, ChoreTaskSensor] = {}

    @callback
    def sync_entities() -> None:
        current = set(manager.tasks)
        for task_id in list(known):
            if task_id not in current:
                _remove_entity(known.pop(task_id))
        new_entities = [
            ChoreTaskSensor(coordinator, entry.entry_id, task_id)
            for task_id in current
            if task_id not in known
        ]
        if new_entities:
            async_add_entities(new_entities)
            for entity in new_entities:
                known[entity.task_id] = entity

    sync_entities()
    entry.async_on_unload(manager.add_listener(sync_entities))
    async_add_entities(
        [
            ChoreOverdueCountSensor(coordinator, entry.entry_id),
            ChoreNextDueSensor(coordinator, entry.entry_id),
        ]
    )


class _ChoreBaseSensor(CoordinatorEntity[ChoreCoordinator], SensorEntity):
    _attr_should_poll = False

    def __init__(self, coordinator: ChoreCoordinator, entry_id: str) -> None:
        super().__init__(coordinator)
        self._entry_id = entry_id
        self._attr_device_info = _device_info(entry_id)


class ChoreTaskSensor(_ChoreBaseSensor):
    def __init__(
        self, coordinator: ChoreCoordinator, entry_id: str, task_id: str
    ) -> None:
        super().__init__(coordinator, entry_id)
        self.task_id = task_id
        self._attr_translation_key = "task"
        self._attr_native_unit_of_measurement = "天"
        # HA 2026 会把 object_id_base 拼上设备名，导致实体 ID 变成
        # sensor.zhou_qi_ren_wu_<name>；显式指定 entity_id 以保持设计约定的
        # sensor.<task>。已有注册表条目时 HA 会沿用原 entity_id。
        task = coordinator.manager.tasks.get(task_id)
        object_id = slugify(task.name) if task is not None else ""
        self.entity_id = f"sensor.{object_id or task_id}"

    @property
    def _task(self) -> Task | None:
        return self.coordinator.manager.tasks.get(self.task_id)

    @property
    def available(self) -> bool:
        return super().available and self._task is not None

    @property
    def unique_id(self) -> str:
        return self.task_id

    @property
    def name(self) -> str | None:
        task = self._task
        return task.name if task else None

    @property
    def icon(self) -> str | None:
        task = self._task
        return task.icon if task else None

    @property
    def native_value(self) -> int | None:
        task = self._task
        if task is None:
            return None
        return days_until_due(task.due_date, dt_util.now().date())

    @property
    def extra_state_attributes(self) -> dict:
        task = self._task
        if task is None:
            return {}
        remaining = days_until_due(task.due_date, dt_util.now().date())
        if remaining < 0:
            status = "overdue"
        elif remaining == 0:
            status = "due_today"
        else:
            status = "ok"
        return {
            "task_id": task.id,
            "due_date": task.due_date.isoformat(),
            "status": status,
            "recurrence_summary": task.recurrence.summary,
            "category": task.category,
            "tags": list(task.tags),
            "last_completed_at": (
                task.last_completed_at.isoformat() if task.last_completed_at else None
            ),
        }


class ChoreOverdueCountSensor(_ChoreBaseSensor):
    _attr_translation_key = "overdue_count"
    _attr_name = "逾期任务数"
    _attr_unique_id = "chore_overdue_count"

    def __init__(self, coordinator: ChoreCoordinator, entry_id: str) -> None:
        super().__init__(coordinator, entry_id)
        # HA 2026 会给 object_id 拼设备名前缀；显式指定以保持规格要求的固定 ID。
        self.entity_id = "sensor.chore_overdue_count"

    @property
    def native_value(self) -> int:
        today = dt_util.now().date()
        return sum(
            1
            for task in self.coordinator.manager.tasks.values()
            if days_until_due(task.due_date, today) < 0
        )

    @property
    def extra_state_attributes(self) -> dict:
        today = dt_util.now().date()
        overdue = []
        for task in self.coordinator.manager.tasks.values():
            remaining = days_until_due(task.due_date, today)
            if remaining < 0:
                overdue.append(
                    {"id": task.id, "name": task.name, "days_overdue": -remaining}
                )
        return {"tasks": overdue}


class ChoreNextDueSensor(_ChoreBaseSensor):
    _attr_translation_key = "next_due"
    _attr_name = "最近到期"
    _attr_unique_id = "chore_next_due"
    _attr_device_class = SensorDeviceClass.TIMESTAMP

    def __init__(self, coordinator: ChoreCoordinator, entry_id: str) -> None:
        super().__init__(coordinator, entry_id)
        # HA 2026 会给 object_id 拼设备名前缀；显式指定以保持规格要求的固定 ID。
        self.entity_id = "sensor.chore_next_due"

    @property
    def native_value(self):
        tasks = list(self.coordinator.manager.tasks.values())
        if not tasks:
            return None
        due = min(task.due_date for task in tasks)
        return dt_util.start_of_local_day(datetime.combine(due, time.min))

    @property
    def extra_state_attributes(self) -> dict:
        tasks = list(self.coordinator.manager.tasks.values())
        if not tasks:
            return {}
        task = min(tasks, key=lambda item: item.due_date)
        return {
            "task_id": task.id,
            "name": task.name,
            "days_until_due": days_until_due(task.due_date, dt_util.now().date()),
        }

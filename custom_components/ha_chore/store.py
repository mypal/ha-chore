"""HA Store 持久化。"""
from __future__ import annotations

import logging
import time
from pathlib import Path

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import STORAGE_KEY, STORAGE_VERSION
from .models import ModelError, Task

_LOGGER = logging.getLogger(__name__)


class ChoreStore:
    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)

    async def async_load(self) -> dict[str, Task]:
        raw = await self._store.async_load()
        if raw is None:
            if Path(self._store.path).exists():
                await self._quarantine()
            return {}
        try:
            tasks_data = raw["tasks"]
            if not isinstance(tasks_data, dict):
                raise ModelError("tasks 必须是对象")
            return {
                task_id: Task.from_dict(task_data)
                for task_id, task_data in tasks_data.items()
            }
        except (KeyError, ModelError, TypeError, ValueError) as err:
            _LOGGER.error("任务数据损坏，已隔离: %s", err)
            await self._quarantine()
            return {}

    async def async_save(self, tasks: dict[str, Task]) -> None:
        await self._store.async_save(
            {
                "version": STORAGE_VERSION,
                "tasks": {task_id: task.to_dict() for task_id, task in tasks.items()},
            }
        )

    async def _quarantine(self) -> None:
        path = Path(self._store.path)
        if not path.exists():
            return
        target = path.with_name(f"{path.name}.corrupt-{int(time.time())}")
        await self.hass.async_add_executor_job(path.rename, target)
        _LOGGER.warning("已将损坏的任务存储移动到 %s", target)

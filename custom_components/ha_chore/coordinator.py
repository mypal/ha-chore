"""协调器：把领域层接入 HA 的定时器、事件与实体刷新。"""
from __future__ import annotations

import logging
from datetime import date, datetime
from typing import Any

from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import CoreState, Event, HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.entity_registry import async_get as async_get_entity_registry
from homeassistant.helpers.event import async_track_time_change
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util

from .const import (
    DOMAIN,
    EVENT_COMPLETED,
    EVENT_DUE,
    EVENT_OVERDUE,
    EVENT_REMINDER,
    SIGNAL_UPDATED,
)
from .manager import ChoreManager
from .models import Task
from .notifications import PendingEvent, evaluate_notifications
from .settings import Settings
from .store import ChoreStore

_LOGGER = logging.getLogger(__name__)


class ChoreCoordinator(DataUpdateCoordinator[dict[str, Task]]):
    def __init__(
        self,
        hass: HomeAssistant,
        store: ChoreStore,
        manager: ChoreManager,
        settings: Settings,
        config_entry=None,
    ) -> None:
        super().__init__(
            hass,
            _LOGGER,
            name=DOMAIN,
            update_interval=None,
            config_entry=config_entry,
        )
        self.store = store
        self.manager = manager
        self.settings = settings
        self._unsub_timers: list[Any] = []

    async def async_setup(self) -> None:
        await self.async_refresh()
        self._register_timers()
        if self.hass.state is CoreState.running:
            await self._async_evaluate_on_startup()
        else:
            # HA 尚未完全启动时，自动化集成可能还未注册监听，延后到 STARTED 再评估。
            self._unsub_timers.append(
                self.hass.bus.async_listen_once(
                    EVENT_HOMEASSISTANT_STARTED,
                    self._handle_ha_started,
                )
            )

    def _is_past_check_time(self, now: datetime) -> bool:
        return (now.hour, now.minute) >= (
            self.settings.check_hour,
            self.settings.check_minute,
        )

    async def _handle_ha_started(self, _event: Event) -> None:
        await self._async_evaluate_on_startup()

    async def _async_evaluate_on_startup(self) -> None:
        now = dt_util.now()
        # 当天尚未到达配置的每日检查时间时，启动不提前补发，交由定时检查触发。
        if not self._is_past_check_time(now):
            return
        await self.async_evaluate(startup=True, today=now.date())

    async def _async_update_data(self) -> dict[str, Task]:
        return dict(self.manager.tasks)

    def _register_timers(self) -> None:
        self._unsub_timers.append(
            async_track_time_change(
                self.hass, self._handle_midnight, hour=0, minute=0, second=0
            )
        )
        self._unsub_timers.append(
            async_track_time_change(
                self.hass,
                self._handle_check,
                hour=self.settings.check_hour,
                minute=self.settings.check_minute,
                second=0,
            )
        )

    async def _handle_midnight(self, now: datetime) -> None:
        await self.async_refresh()
        # 午夜刷新后任务状态（如天数）可能变化，广播给 WS 订阅客户端。
        async_dispatcher_send(self.hass, SIGNAL_UPDATED)

    async def _handle_check(self, now: datetime) -> None:
        await self.async_evaluate()
        await self.async_refresh()

    async def async_evaluate(self, startup: bool = False, today: date | None = None) -> None:
        current = today or dt_util.now().date()
        changed = False
        for task in list(self.manager.tasks.values()):
            events, notified = evaluate_notifications(
                task,
                current,
                self.manager.defaults,
                suppress_overdue=startup and not self.settings.startup_catch_up,
            )
            if notified != task.notified:
                task.notified = notified
                changed = True
            for event in events:
                self._fire_event(task, event)
        if changed:
            await self.store.async_save(self.manager.tasks)
        # 评估/刷新完成后广播最新快照，覆盖写操作经 _persist_and_refresh 的路径。
        async_dispatcher_send(self.hass, SIGNAL_UPDATED)

    def _fire_event(self, task: Task, event: PendingEvent) -> None:
        payload = {
            "task_id": task.id,
            "name": task.name,
            "category": task.category,
            "tags": list(task.tags),
            "due_date": task.due_date.isoformat(),
            "entity_id": self.entity_id_for(task.id),
        }
        if event.kind == "reminder":
            payload["days_before"] = event.days_before
            event_name = EVENT_REMINDER
        elif event.kind == "overdue":
            payload["days_overdue"] = event.days_overdue
            event_name = EVENT_OVERDUE
        else:
            event_name = EVENT_DUE
        self.hass.bus.async_fire(event_name, payload)

    @callback
    def entity_id_for(self, task_id: str) -> str | None:
        registry = async_get_entity_registry(self.hass)
        return registry.async_get_entity_id("sensor", DOMAIN, task_id)

    async def _persist_and_refresh(self) -> None:
        await self.store.async_save(self.manager.tasks)
        await self.async_refresh()
        await self.async_evaluate()

    async def async_create(self, **kwargs: Any) -> Task:
        task = await self.manager.async_create(**kwargs)
        await self._persist_and_refresh()
        return task

    async def async_update(self, task_id: str, **kwargs: Any) -> Task:
        task = await self.manager.async_update(task_id, **kwargs)
        await self._persist_and_refresh()
        return task

    async def async_delete(self, task_id: str) -> Task:
        task = await self.manager.async_delete(task_id)
        await self.store.async_save(self.manager.tasks)
        await self.async_refresh()
        # 删除不经 async_evaluate，需在此显式广播最新快照。
        async_dispatcher_send(self.hass, SIGNAL_UPDATED)
        return task

    async def async_complete(
        self,
        task_id: str,
        completed_at: date | str | None = None,
        now: datetime | None = None,
    ) -> Task:
        task = await self.manager.async_complete(task_id, completed_at, now)
        record = task.history[-1]
        await self._persist_and_refresh()
        self.hass.bus.async_fire(
            EVENT_COMPLETED,
            {
                "task_id": task.id,
                "name": task.name,
                "category": task.category,
                "tags": list(task.tags),
                "due_date": record.due_date_at_completion.isoformat(),
                "entity_id": self.entity_id_for(task.id),
                "completed_at": record.completed_at.isoformat(),
                "deviation_days": record.deviation_days,
                "retroactive": record.retroactive,
            },
        )
        return task

    async def async_undo_complete(
        self, task_id: str, now: datetime | None = None
    ) -> Task:
        task = await self.manager.async_undo_complete(task_id, now)
        await self._persist_and_refresh()
        return task

    async def async_shutdown(self) -> None:
        for unsubscribe in self._unsub_timers:
            unsubscribe()
        self._unsub_timers.clear()
        # 基类会设置关闭标记并清理其刷新/卸载回调，必须调用，
        # 否则真实集成卸载时基类注册的清理会被静默跳过。
        await super().async_shutdown()

"""周期任务集成入口。"""
from __future__ import annotations

import logging

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from . import frontend, services, websocket_api
from .const import DOMAIN
from .coordinator import ChoreCoordinator
from .manager import ChoreManager
from .models import Reminders
from .settings import parse_settings
from .store import ChoreStore

_LOGGER = logging.getLogger(__name__)


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    services.async_register(hass)
    websocket_api.async_register(hass)
    frontend.async_register(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    settings = parse_settings(entry.options)
    store = ChoreStore(hass)
    tasks = await store.async_load()
    manager = ChoreManager(
        tasks,
        Reminders(before_days=settings.before_days, overdue_days=settings.overdue_days),
        settings.history_limit,
    )
    coordinator = ChoreCoordinator(hass, store, manager, settings, config_entry=entry)
    hass.data[DOMAIN] = coordinator
    # 正常卸载路径由 async_on_unload 回调兜底移除协调器（pop 幂等，与
    # async_unload_entry 中的 pop 可共存）。
    entry.async_on_unload(lambda: hass.data.pop(DOMAIN, None))
    try:
        await hass.config_entries.async_forward_entry_setups(entry, ["sensor"])
        await coordinator.async_setup()
    except Exception:
        # HA 的通用异常分支不会执行 async_on_unload，必须显式清理半初始化
        # 协调器，避免 setup 失败后 DOMAIN 与定时器残留在 hass.data 中。
        hass.data.pop(DOMAIN, None)
        await coordinator.async_shutdown()
        raise
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, ["sensor"])
    if unloaded:
        coordinator = hass.data.pop(DOMAIN, None)
        if coordinator is not None:
            await coordinator.async_shutdown()
    return unloaded


async def _async_update_listener(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)

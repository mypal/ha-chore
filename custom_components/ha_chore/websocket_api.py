"""卡片使用的 WebSocket 命令。"""
from __future__ import annotations

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.util import dt as dt_util

from .const import DOMAIN, SIGNAL_UPDATED
from .icon_suggestions import suggest_icon
from .manager import TaskNotFoundError, ValidationError
from .models import ModelError
from .views import snapshot, task_detail, task_summary

WS_REGISTERED = "ha_chore_ws_registered"


def _coordinator(hass: HomeAssistant):
    return hass.data.get(DOMAIN)


def _send_error(connection, msg_id: int, code: str, message: str) -> None:
    connection.send_error(msg_id, code, message)


@callback
def async_register(hass: HomeAssistant) -> None:
    if hass.data.get(WS_REGISTERED):
        return
    hass.data[WS_REGISTERED] = True

    @websocket_api.websocket_command({vol.Required("type"): "ha_chore/subscribe"})
    @websocket_api.async_response
    async def ws_subscribe(hass, connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return

        @callback
        def push() -> None:
            # reload 后 hass.data 会指向新协调器，每次推送时重新获取，
            # 避免闭包持有已被卸载的旧协调器导致订阅静默失效。
            current = _coordinator(hass)
            if current is None:
                return
            connection.send_message(
                websocket_api.event_message(
                    msg["id"],
                    snapshot(current.manager, dt_util.now().date()),
                )
            )

        push()
        connection.subscriptions[msg["id"]] = async_dispatcher_connect(
            hass, SIGNAL_UPDATED, push
        )

    @websocket_api.websocket_command(
        {
            vol.Required("type"): "ha_chore/create",
            vol.Required("name"): str,
            vol.Optional("icon"): str,
            vol.Optional("category"): vol.Any(None, str),
            vol.Optional("tags"): [str],
            vol.Required("recurrence"): dict,
            vol.Optional("last_completed_at"): str,
            vol.Optional("due_date"): str,
            vol.Optional("reminders"): vol.Any(None, dict),
        }
    )
    @websocket_api.async_response
    async def ws_create(hass, connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            task = await coordinator.async_create(
                name=msg["name"],
                icon=msg.get("icon") or suggest_icon(msg["name"]),
                category=msg.get("category"),
                tags=msg.get("tags"),
                recurrence=msg["recurrence"],
                last_completed_at=msg.get("last_completed_at"),
                due_date=msg.get("due_date"),
                reminders=msg.get("reminders"),
            )
        except (ModelError, ValidationError) as err:
            _send_error(connection, msg["id"], "invalid_format", str(err))
            return
        connection.send_result(
            msg["id"], {"task": task_summary(task, dt_util.now().date())}
        )

    @websocket_api.websocket_command(
        {
            vol.Required("type"): "ha_chore/update",
            vol.Required("task_id"): str,
            vol.Optional("name"): str,
            vol.Optional("icon"): str,
            vol.Optional("category"): vol.Any(None, str),
            vol.Optional("tags"): [str],
            vol.Optional("recurrence"): dict,
            vol.Optional("due_date"): str,
            vol.Optional("reminders"): vol.Any(None, dict),
        }
    )
    @websocket_api.async_response
    async def ws_update(hass, connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        kwargs = {
            key: msg[key]
            for key in (
                "name", "icon", "category", "tags", "recurrence", "due_date", "reminders"
            )
            if key in msg
        }
        try:
            task = await coordinator.async_update(msg["task_id"], **kwargs)
        except TaskNotFoundError:
            _send_error(connection, msg["id"], "not_found", "任务不存在")
            return
        except (ModelError, ValidationError) as err:
            _send_error(connection, msg["id"], "invalid_format", str(err))
            return
        connection.send_result(
            msg["id"], {"task": task_summary(task, dt_util.now().date())}
        )

    @websocket_api.websocket_command(
        {vol.Required("type"): "ha_chore/delete", vol.Required("task_id"): str}
    )
    @websocket_api.async_response
    async def ws_delete(hass, connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            await coordinator.async_delete(msg["task_id"])
        except TaskNotFoundError:
            _send_error(connection, msg["id"], "not_found", "任务不存在")
            return
        connection.send_result(msg["id"], {"deleted": msg["task_id"]})

    @websocket_api.websocket_command(
        {
            vol.Required("type"): "ha_chore/complete",
            vol.Required("task_id"): str,
            vol.Optional("completed_at"): str,
        }
    )
    @websocket_api.async_response
    async def ws_complete(hass, connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            task = await coordinator.async_complete(
                msg["task_id"], msg.get("completed_at")
            )
        except TaskNotFoundError:
            _send_error(connection, msg["id"], "not_found", "任务不存在")
            return
        except ValidationError as err:
            _send_error(connection, msg["id"], "invalid_format", str(err))
            return
        connection.send_result(
            msg["id"], {"task": task_summary(task, dt_util.now().date())}
        )

    @websocket_api.websocket_command(
        {vol.Required("type"): "ha_chore/undo_complete", vol.Required("task_id"): str}
    )
    @websocket_api.async_response
    async def ws_undo(hass, connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            task = await coordinator.async_undo_complete(msg["task_id"])
        except TaskNotFoundError:
            _send_error(connection, msg["id"], "not_found", "任务不存在")
            return
        except ValidationError as err:
            _send_error(connection, msg["id"], "invalid_format", str(err))
            return
        connection.send_result(
            msg["id"], {"task": task_summary(task, dt_util.now().date())}
        )

    @websocket_api.websocket_command(
        {vol.Required("type"): "ha_chore/suggest_icon", vol.Required("name"): str}
    )
    @websocket_api.async_response
    async def ws_suggest_icon(hass, connection, msg):
        connection.send_result(msg["id"], {"icon": suggest_icon(msg["name"])})

    @websocket_api.websocket_command(
        {
            vol.Required("type"): "ha_chore/preview_complete",
            vol.Required("task_id"): str,
            vol.Optional("completed_at"): str,
        }
    )
    @websocket_api.async_response
    async def ws_preview_complete(hass, connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            next_due = coordinator.manager.preview_complete(
                msg["task_id"], msg.get("completed_at")
            )
        except TaskNotFoundError:
            _send_error(connection, msg["id"], "not_found", "任务不存在")
            return
        except ValidationError as err:
            _send_error(connection, msg["id"], "invalid_format", str(err))
            return
        connection.send_result(msg["id"], {"next_due": next_due.isoformat()})

    @websocket_api.websocket_command(
        {
            vol.Required("type"): "ha_chore/preview_schedule",
            vol.Required("recurrence"): dict,
            vol.Optional("last_completed_at"): str,
        }
    )
    @websocket_api.async_response
    async def ws_preview_schedule(hass, connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            next_due = coordinator.manager.preview_schedule(
                msg["recurrence"], msg.get("last_completed_at")
            )
        except (ModelError, ValidationError) as err:
            _send_error(connection, msg["id"], "invalid_format", str(err))
            return
        connection.send_result(msg["id"], {"next_due": next_due.isoformat()})

    @websocket_api.websocket_command(
        {
            vol.Required("type"): "ha_chore/get",
            vol.Required("task_id"): str,
            vol.Optional("history_offset", default=0): int,
            vol.Optional("history_limit", default=20): int,
        }
    )
    @websocket_api.async_response
    async def ws_get(hass, connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            task = coordinator.manager.get(msg["task_id"])
        except TaskNotFoundError:
            _send_error(connection, msg["id"], "not_found", "任务不存在")
            return
        detail = task_detail(task, msg["history_offset"], msg["history_limit"])
        detail["task"] = task_summary(task, dt_util.now().date())
        connection.send_result(msg["id"], detail)

    for command in (
        ws_subscribe,
        ws_create,
        ws_update,
        ws_delete,
        ws_complete,
        ws_undo,
        ws_suggest_icon,
        ws_preview_complete,
        ws_preview_schedule,
        ws_get,
    ):
        websocket_api.async_register_command(hass, command)

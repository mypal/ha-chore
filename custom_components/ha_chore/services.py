"""HA 服务入口。"""
from __future__ import annotations

from datetime import date

import voluptuous as vol
from homeassistant.core import HomeAssistant, SupportsResponse, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv

from .const import (
    DOMAIN,
    SERVICE_COMPLETE,
    SERVICE_CREATE,
    SERVICE_DELETE,
    SERVICE_UNDO_COMPLETE,
    SERVICE_UPDATE,
)
from .icon_suggestions import suggest_icon
from .manager import TaskNotFoundError, ValidationError
from .models import ModelError

ATTR_TASK_ID = "task_id"
ATTR_NAME = "name"
ATTR_ICON = "icon"
ATTR_CATEGORY = "category"
ATTR_TAGS = "tags"
ATTR_RECURRENCE = "recurrence"
ATTR_LAST_COMPLETED = "last_completed_at"
ATTR_DUE_DATE = "due_date"
ATTR_REMINDERS = "reminders"
ATTR_COMPLETED_AT = "completed_at"


def _parse_date(value: str) -> date:
    try:
        return date.fromisoformat(value)
    except ValueError as err:
        raise vol.Invalid("日期格式应为 YYYY-MM-DD") from err


DATE = vol.All(str, _parse_date)

CREATE_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_NAME): cv.string,
        vol.Optional(ATTR_ICON): cv.string,
        vol.Optional(ATTR_CATEGORY): cv.string,
        vol.Optional(ATTR_TAGS, default=list): vol.All(cv.ensure_list, [cv.string]),
        vol.Required(ATTR_RECURRENCE): dict,
        vol.Optional(ATTR_LAST_COMPLETED): DATE,
        vol.Optional(ATTR_DUE_DATE): DATE,
        vol.Optional(ATTR_REMINDERS): dict,
    }
)

UPDATE_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_TASK_ID): cv.string,
        vol.Optional(ATTR_NAME): cv.string,
        vol.Optional(ATTR_ICON): cv.string,
        vol.Optional(ATTR_CATEGORY): vol.Any(None, cv.string),
        vol.Optional(ATTR_TAGS): vol.All(cv.ensure_list, [cv.string]),
        vol.Optional(ATTR_RECURRENCE): dict,
        vol.Optional(ATTR_DUE_DATE): DATE,
        vol.Optional(ATTR_REMINDERS): vol.Any(None, dict),
    }
)

TASK_ID_SCHEMA = vol.Schema({vol.Required(ATTR_TASK_ID): cv.string})
COMPLETE_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_TASK_ID): cv.string,
        vol.Optional(ATTR_COMPLETED_AT): DATE,
    }
)


def _coordinator(hass: HomeAssistant):
    coordinator = hass.data.get(DOMAIN)
    if coordinator is None:
        raise ServiceValidationError("周期任务集成未初始化")
    return coordinator


def _translate_error(err: Exception) -> ServiceValidationError:
    if isinstance(err, TaskNotFoundError):
        return ServiceValidationError("任务不存在")
    return ServiceValidationError(str(err))


@callback
def async_register(hass: HomeAssistant) -> None:
    if hass.services.has_service(DOMAIN, SERVICE_CREATE):
        return

    async def handle_create(call) -> dict:
        try:
            task = await _coordinator(hass).async_create(
                name=call.data[ATTR_NAME],
                icon=call.data.get(ATTR_ICON) or suggest_icon(call.data[ATTR_NAME]),
                category=call.data.get(ATTR_CATEGORY),
                tags=call.data.get(ATTR_TAGS),
                recurrence=call.data[ATTR_RECURRENCE],
                last_completed_at=call.data.get(ATTR_LAST_COMPLETED),
                due_date=call.data.get(ATTR_DUE_DATE),
                reminders=call.data.get(ATTR_REMINDERS),
            )
        except (ModelError, ValidationError, TaskNotFoundError) as err:
            raise _translate_error(err) from err
        return {"task": task.to_dict()}

    async def handle_update(call) -> dict:
        kwargs = {}
        for key in (
            ATTR_NAME,
            ATTR_ICON,
            ATTR_CATEGORY,
            ATTR_TAGS,
            ATTR_RECURRENCE,
            ATTR_DUE_DATE,
            ATTR_REMINDERS,
        ):
            if key in call.data:
                kwargs[key] = call.data[key]
        try:
            task = await _coordinator(hass).async_update(call.data[ATTR_TASK_ID], **kwargs)
        except (ModelError, ValidationError, TaskNotFoundError) as err:
            raise _translate_error(err) from err
        return {"task": task.to_dict()}

    async def handle_delete(call) -> dict:
        try:
            await _coordinator(hass).async_delete(call.data[ATTR_TASK_ID])
        except TaskNotFoundError as err:
            raise _translate_error(err) from err
        return {"deleted": call.data[ATTR_TASK_ID]}

    async def handle_complete(call) -> dict:
        try:
            task = await _coordinator(hass).async_complete(
                call.data[ATTR_TASK_ID], call.data.get(ATTR_COMPLETED_AT)
            )
        except (ValidationError, TaskNotFoundError) as err:
            raise _translate_error(err) from err
        return {"task": task.to_dict()}

    async def handle_undo_complete(call) -> dict:
        try:
            task = await _coordinator(hass).async_undo_complete(call.data[ATTR_TASK_ID])
        except (ValidationError, TaskNotFoundError) as err:
            raise _translate_error(err) from err
        return {"task": task.to_dict()}

    hass.services.async_register(
        DOMAIN, SERVICE_CREATE, handle_create, schema=CREATE_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN, SERVICE_UPDATE, handle_update, schema=UPDATE_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN, SERVICE_DELETE, handle_delete, schema=TASK_ID_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN, SERVICE_COMPLETE, handle_complete, schema=COMPLETE_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN, SERVICE_UNDO_COMPLETE, handle_undo_complete, schema=TASK_ID_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )


@callback
def async_unregister(hass: HomeAssistant) -> None:
    for service in (
        SERVICE_CREATE,
        SERVICE_UPDATE,
        SERVICE_DELETE,
        SERVICE_COMPLETE,
        SERVICE_UNDO_COMPLETE,
    ):
        if hass.services.has_service(DOMAIN, service):
            hass.services.async_remove(DOMAIN, service)

"""配置流与选项流。"""
from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.helpers import selector

from .const import (
    CONF_CHECK_TIME,
    CONF_DEFAULT_BEFORE_DAYS,
    CONF_DEFAULT_OVERDUE_DAYS,
    CONF_HISTORY_LIMIT,
    CONF_STARTUP_CATCH_UP,
    DEFAULT_OPTIONS,
    DOMAIN,
)
from .settings import parse_days, parse_time


def _validate_time(value: str) -> str:
    parse_time(value)
    return value


def _validate_days(value: str) -> str:
    return ",".join(str(day) for day in parse_days(value))


def _schema(defaults: dict[str, Any]) -> vol.Schema:
    return vol.Schema(
        {
            vol.Required(CONF_CHECK_TIME, default=defaults[CONF_CHECK_TIME]): vol.All(
                str, _validate_time
            ),
            vol.Required(
                CONF_DEFAULT_BEFORE_DAYS, default=defaults[CONF_DEFAULT_BEFORE_DAYS]
            ): vol.All(str, _validate_days),
            vol.Required(
                CONF_DEFAULT_OVERDUE_DAYS, default=defaults[CONF_DEFAULT_OVERDUE_DAYS]
            ): vol.All(str, _validate_days),
            vol.Required(
                CONF_HISTORY_LIMIT, default=defaults[CONF_HISTORY_LIMIT]
            ): selector.NumberSelector(
                selector.NumberSelectorConfig(
                    min=0,
                    max=5000,
                    mode=selector.NumberSelectorMode.BOX,
                )
            ),
            vol.Required(
                CONF_STARTUP_CATCH_UP, default=defaults[CONF_STARTUP_CATCH_UP]
            ): selector.BooleanSelector(),
        }
    )


def _options_from_input(user_input: dict[str, Any]) -> dict[str, Any]:
    return {
        CONF_CHECK_TIME: user_input[CONF_CHECK_TIME],
        CONF_DEFAULT_BEFORE_DAYS: ",".join(
            str(day) for day in parse_days(user_input[CONF_DEFAULT_BEFORE_DAYS])
        ),
        CONF_DEFAULT_OVERDUE_DAYS: ",".join(
            str(day) for day in parse_days(user_input[CONF_DEFAULT_OVERDUE_DAYS])
        ),
        CONF_HISTORY_LIMIT: int(user_input[CONF_HISTORY_LIMIT]),
        CONF_STARTUP_CATCH_UP: bool(user_input[CONF_STARTUP_CATCH_UP]),
    }


class HaChoreConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        if user_input is None:
            return self.async_show_form(step_id="user", data_schema=_schema(DEFAULT_OPTIONS))
        return self.async_create_entry(
            title="周期任务",
            data={},
            options=_options_from_input(user_input),
        )

    @staticmethod
    def async_get_options_flow(config_entry):
        return HaChoreOptionsFlow()


class HaChoreOptionsFlow(config_entries.OptionsFlow):
    async def async_step_init(self, user_input=None):
        if user_input is None:
            current = {**DEFAULT_OPTIONS, **self.config_entry.options}
            return self.async_show_form(step_id="init", data_schema=_schema(current))
        return self.async_create_entry(title="", data=_options_from_input(user_input))

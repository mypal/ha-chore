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


def _schema(defaults: dict[str, Any]) -> vol.Schema:
    # 字段只使用 HA 可序列化的基础类型；具体校验放在步骤里执行，
    # 避免 HA 2026.11 的 probatio 无法序列化自定义校验函数而返回 500。
    return vol.Schema(
        {
            vol.Required(CONF_CHECK_TIME, default=defaults[CONF_CHECK_TIME]): str,
            vol.Required(
                CONF_DEFAULT_BEFORE_DAYS, default=defaults[CONF_DEFAULT_BEFORE_DAYS]
            ): str,
            vol.Required(
                CONF_DEFAULT_OVERDUE_DAYS, default=defaults[CONF_DEFAULT_OVERDUE_DAYS]
            ): str,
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
    check_time = user_input[CONF_CHECK_TIME]
    parse_time(check_time)
    return {
        CONF_CHECK_TIME: check_time,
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
        errors: dict[str, str] = {}
        if user_input is not None:
            try:
                options = _options_from_input(user_input)
            except (TypeError, ValueError):
                errors["base"] = "invalid_settings"
            else:
                return self.async_create_entry(title="周期任务", data={}, options=options)
        defaults = {**DEFAULT_OPTIONS, **(user_input or {})}
        return self.async_show_form(
            step_id="user", data_schema=_schema(defaults), errors=errors
        )

    @staticmethod
    def async_get_options_flow(config_entry):
        return HaChoreOptionsFlow()


class HaChoreOptionsFlow(config_entries.OptionsFlow):
    async def async_step_init(self, user_input=None):
        errors: dict[str, str] = {}
        if user_input is not None:
            try:
                options = _options_from_input(user_input)
            except (TypeError, ValueError):
                errors["base"] = "invalid_settings"
            else:
                return self.async_create_entry(title="", data=options)
        current = {
            **DEFAULT_OPTIONS,
            **self.config_entry.options,
            **(user_input or {}),
        }
        return self.async_show_form(
            step_id="init", data_schema=_schema(current), errors=errors
        )

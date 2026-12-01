from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResultType

from custom_components.ha_chore.const import DOMAIN

USER_INPUT = {
    "check_time": "08:30",
    "default_before_days": "7,1",
    "default_overdue_days": "1",
    "history_limit": 100,
    "startup_catch_up": False,
}


async def test_user_flow_creates_entry(hass):
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] == FlowResultType.FORM

    result = await hass.config_entries.flow.async_configure(result["flow_id"], USER_INPUT)
    assert result["type"] == FlowResultType.CREATE_ENTRY
    assert result["title"] == "周期任务"
    assert result["options"]["check_time"] == "08:30"
    assert result["options"]["history_limit"] == 100


async def test_user_flow_invalid_settings_shows_error(hass):
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {**USER_INPUT, "check_time": "25:00"}
    )
    assert result["type"] == FlowResultType.FORM
    assert result["errors"] == {"base": "invalid_settings"}


async def test_user_flow_rejects_out_of_range_days(hass):
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {**USER_INPUT, "default_before_days": "7,400"}
    )
    assert result["type"] == FlowResultType.FORM
    assert result["errors"] == {"base": "invalid_settings"}


async def test_options_flow_updates_options(hass):
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(result["flow_id"], USER_INPUT)
    entry = hass.config_entries.async_entries(DOMAIN)[0]

    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] == FlowResultType.FORM

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {**USER_INPUT, "check_time": "07:15"}
    )
    assert result["type"] == FlowResultType.CREATE_ENTRY
    assert entry.options["check_time"] == "07:15"

import sys
import types
from pathlib import Path

from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResultType

from custom_components.ha_chore.const import DOMAIN

# ha_chore 的 manifest 声明依赖 frontend，而测试环境未安装 hass_frontend
# 包。这里注入一个最小的桩模块，使 frontend 依赖能在配置流测试中完成初始化。
if "hass_frontend" not in sys.modules:
    _hass_frontend = types.ModuleType("hass_frontend")
    _hass_frontend.where = lambda: Path(__file__).parent
    sys.modules["hass_frontend"] = _hass_frontend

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

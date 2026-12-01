from unittest.mock import patch

from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ha_chore.const import DEFAULT_OPTIONS, DOMAIN
from custom_components.ha_chore.coordinator import ChoreCoordinator


async def test_setup_and_unload(hass):
    await async_setup_component(hass, "http", {})
    await async_setup_component(hass, "frontend", {})
    assert await async_setup_component(hass, DOMAIN, {})

    entry = MockConfigEntry(domain=DOMAIN, data={}, options=DEFAULT_OPTIONS)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    coordinator = hass.data[DOMAIN]
    assert coordinator is not None
    assert hass.services.has_service(DOMAIN, "create")

    registry = er.async_get(hass)
    entity_id = registry.async_get_entity_id("sensor", DOMAIN, "chore_overdue_count")
    assert entity_id is not None
    assert hass.states.get(entity_id) is not None
    # 汇总传感器需按规格生成固定 object_id。
    assert hass.states.get("sensor.chore_overdue_count") is not None
    assert hass.states.get("sensor.chore_next_due") is not None

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert DOMAIN not in hass.data


async def test_setup_failure_cleans_coordinator(hass):
    await async_setup_component(hass, "http", {})
    await async_setup_component(hass, "frontend", {})
    assert await async_setup_component(hass, DOMAIN, {})

    entry = MockConfigEntry(domain=DOMAIN, data={}, options=DEFAULT_OPTIONS)
    entry.add_to_hass(hass)
    with patch.object(
        ChoreCoordinator, "async_setup", side_effect=RuntimeError("初始化失败")
    ):
        assert not await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    # 通用异常路径不会触发 async_on_unload，入口需显式清理协调器。
    assert DOMAIN not in hass.data

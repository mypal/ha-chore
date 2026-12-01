from pathlib import Path
from unittest.mock import AsyncMock, patch

from homeassistant.components.http import StaticPathConfig
from homeassistant.setup import async_setup_component

from custom_components.ha_chore import frontend
from custom_components.ha_chore.const import FRONTEND_URL, VERSION
from custom_components.ha_chore.frontend import async_register

ROOT = Path(__file__).parents[1]


async def test_frontend_registers_once(hass):
    await async_setup_component(hass, "http", {})
    asset = Path(frontend.__file__).parent / "www" / "ha-chore-card.js"
    register_static = AsyncMock()
    with (
        patch.object(Path, "is_file", return_value=True),
        patch("custom_components.ha_chore.frontend.add_extra_js_url") as add_js,
        patch.object(hass.http, "async_register_static_paths", register_static),
    ):
        async_register(hass)
        async_register(hass)
        await hass.async_block_till_done()
    assert hass.data["ha_chore_frontend_registered"] is True
    add_js.assert_called_once_with(hass, f"{FRONTEND_URL}?v={VERSION}")
    register_static.assert_called_once_with(
        [StaticPathConfig(FRONTEND_URL, str(asset), False)]
    )


async def test_frontend_skips_when_asset_missing(hass):
    await async_setup_component(hass, "http", {})
    register_static = AsyncMock()
    with (
        patch.object(Path, "is_file", return_value=False),
        patch("custom_components.ha_chore.frontend.add_extra_js_url") as add_js,
        patch.object(hass.http, "async_register_static_paths", register_static),
    ):
        async_register(hass)
        await hass.async_block_till_done()
    # 资源缺失时不注册、不置标志，以便资源就绪后可重试。
    assert hass.data.get(frontend.FRONTEND_REGISTERED) is not True
    add_js.assert_not_called()
    register_static.assert_not_called()


def test_frontend_asset_path_constant():
    assert FRONTEND_URL.startswith("/")
    assert VERSION == "0.1.2"
    assert (ROOT / "custom_components" / "ha_chore" / "www").is_dir()

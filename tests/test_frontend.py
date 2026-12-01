from pathlib import Path
from unittest.mock import patch

from homeassistant.setup import async_setup_component

from custom_components.ha_chore.const import FRONTEND_URL, VERSION
from custom_components.ha_chore.frontend import async_register

ROOT = Path(__file__).parents[1]


async def test_frontend_registers_once(hass):
    await async_setup_component(hass, "http", {})
    with patch("custom_components.ha_chore.frontend.add_extra_js_url") as add_js:
        async_register(hass)
        async_register(hass)
    assert hass.data["ha_chore_frontend_registered"] is True
    add_js.assert_called_once_with(hass, f"{FRONTEND_URL}?v={VERSION}")


def test_frontend_asset_path_constant():
    assert FRONTEND_URL.startswith("/")
    assert VERSION == "0.1.0"
    assert (ROOT / "custom_components" / "ha_chore" / "www").is_dir()

"""注册卡片静态资源并自动加载。"""
from __future__ import annotations

import logging
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant, callback

from .const import FRONTEND_URL, VERSION

_LOGGER = logging.getLogger(__name__)
FRONTEND_REGISTERED = "ha_chore_frontend_registered"


@callback
def async_register(hass: HomeAssistant) -> None:
    if hass.data.get(FRONTEND_REGISTERED):
        return
    if hass.http is None:
        _LOGGER.warning("HTTP 组件未初始化，跳过卡片资源注册")
        return
    asset = Path(__file__).parent / "www" / "ha-chore-card.js"
    if not asset.is_file():
        # 资源尚未生成（前端构建后续产出），仅警告一次并跳过注册；
        # 不置 FRONTEND_REGISTERED，资源就绪后可再次尝试。
        _LOGGER.warning("卡片资源不存在，跳过注册: %s", asset)
        return
    hass.data[FRONTEND_REGISTERED] = True
    # HA 2025.1.4 的 async_register_static_paths 是协程，需在事件循环中执行。
    # 本函数保持同步回调（测试与调用方约定），因此调度为任务而非丢弃协程。
    hass.async_create_task(
        hass.http.async_register_static_paths(
            [StaticPathConfig(FRONTEND_URL, str(asset), False)]
        )
    )
    add_extra_js_url(hass, f"{FRONTEND_URL}?v={VERSION}")

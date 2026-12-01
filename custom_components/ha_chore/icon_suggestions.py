"""按中文任务名推荐 MDI 图标。"""
from __future__ import annotations

import random

ICON_KEYWORDS: dict[str, str] = {
    "打扫": "mdi:broom",
    "扫地": "mdi:robot-vacuum",
    "拖地": "mdi:broom",
    "擦窗": "mdi:window-closed-variant",
    "洗衣": "mdi:washing-machine",
    "洗碗": "mdi:dishwasher",
    "冰箱": "mdi:fridge",
    "空调": "mdi:air-conditioner",
    "滤芯": "mdi:water-filter",
    "净水": "mdi:water-filter",
    "电池": "mdi:battery",
    "信用卡": "mdi:credit-card",
    "还款": "mdi:credit-card",
    "账单": "mdi:receipt-text",
    "房租": "mdi:home-city",
    "水费": "mdi:water",
    "电费": "mdi:flash",
    "燃气": "mdi:fire",
    "保险": "mdi:shield-check",
    "体检": "mdi:stethoscope",
    "吃药": "mdi:pill",
    "药": "mdi:pill",
    "浇花": "mdi:watering-can",
    "宠物": "mdi:paw",
    "洗车": "mdi:car-wash",
    "车": "mdi:car",
    "保养": "mdi:car-wrench",
    "维修": "mdi:tools",
    "整理": "mdi:package-variant",
    "除螨": "mdi:bed",
    "床单": "mdi:bed",
    "毛巾": "mdi:washing-machine",
}

DEFAULT_ICONS: tuple[str, ...] = (
    "mdi:check-circle-outline",
    "mdi:clipboard-check-outline",
    "mdi:calendar-check",
    "mdi:home-clock",
    "mdi:bell-check-outline",
    "mdi:format-list-checks",
)


def suggest_icon(name: str, rng: random.Random | None = None) -> str:
    matches = [keyword for keyword in ICON_KEYWORDS if keyword in name]
    if matches:
        best = max(matches, key=len)
        return ICON_KEYWORDS[best]
    return (rng or random).choice(DEFAULT_ICONS)

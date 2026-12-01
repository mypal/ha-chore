import random

from custom_components.ha_chore.icon_suggestions import (
    DEFAULT_ICONS,
    ICON_KEYWORDS,
    suggest_icon,
)


def test_matches_chinese_keyword():
    assert suggest_icon("换净水器滤芯") == "mdi:water-filter"
    assert suggest_icon("还信用卡") == "mdi:credit-card"
    assert suggest_icon("预约体检") == "mdi:stethoscope"


def test_longest_keyword_wins():
    assert ICON_KEYWORDS["洗车"] != ICON_KEYWORDS["车"]
    assert suggest_icon("周末洗车") == ICON_KEYWORDS["洗车"]


def test_unknown_name_falls_back_to_pool():
    rng = random.Random(0)
    icon = suggest_icon("完全不存在的事情", rng=rng)
    assert icon in DEFAULT_ICONS

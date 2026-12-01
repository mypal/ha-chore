"""全局选项解析。"""
from __future__ import annotations

import re
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from typing import Any

from .const import (
    CONF_CHECK_TIME,
    CONF_DEFAULT_BEFORE_DAYS,
    CONF_DEFAULT_OVERDUE_DAYS,
    CONF_HISTORY_LIMIT,
    CONF_STARTUP_CATCH_UP,
    DEFAULT_BEFORE_DAYS,
    DEFAULT_CHECK_TIME,
    DEFAULT_HISTORY_LIMIT,
    DEFAULT_OVERDUE_DAYS,
    DEFAULT_STARTUP_CATCH_UP,
)

_TIME_RE = re.compile(r"^([01]?\d|2[0-3]):([0-5]\d)$")


@dataclass(frozen=True)
class Settings:
    check_hour: int
    check_minute: int
    before_days: tuple[int, ...]
    overdue_days: tuple[int, ...]
    history_limit: int
    startup_catch_up: bool


def parse_time(value: str) -> tuple[int, int]:
    match = _TIME_RE.fullmatch(value.strip())
    if not match:
        raise ValueError("检查时刻格式应为 HH:MM")
    return int(match.group(1)), int(match.group(2))


def parse_days(value: str | Iterable[int]) -> tuple[int, ...]:
    try:
        if isinstance(value, str):
            numbers = [int(part.strip()) for part in value.split(",") if part.strip()]
        else:
            numbers = [int(item) for item in value]
    except (TypeError, ValueError) as err:
        raise ValueError("提醒天数必须是逗号分隔的整数") from err
    if any(number < 0 or number > 365 for number in numbers):
        raise ValueError("提醒天数必须在 0-365 之间")
    return tuple(sorted(set(numbers)))


def parse_settings(options: Mapping[str, Any]) -> Settings:
    hour, minute = parse_time(str(options.get(CONF_CHECK_TIME, DEFAULT_CHECK_TIME)))
    try:
        history_limit = int(options.get(CONF_HISTORY_LIMIT, DEFAULT_HISTORY_LIMIT))
    except (TypeError, ValueError):
        history_limit = DEFAULT_HISTORY_LIMIT
    if history_limit < 0:
        history_limit = DEFAULT_HISTORY_LIMIT
    return Settings(
        check_hour=hour,
        check_minute=minute,
        before_days=parse_days(options.get(CONF_DEFAULT_BEFORE_DAYS, DEFAULT_BEFORE_DAYS)),
        overdue_days=parse_days(options.get(CONF_DEFAULT_OVERDUE_DAYS, DEFAULT_OVERDUE_DAYS)),
        history_limit=history_limit,
        startup_catch_up=bool(options.get(CONF_STARTUP_CATCH_UP, DEFAULT_STARTUP_CATCH_UP)),
    )

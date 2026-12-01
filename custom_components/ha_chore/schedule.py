"""周期排期计算，保持纯函数。"""
from __future__ import annotations

import calendar
from datetime import date, datetime, time, timedelta

from croniter import croniter

from .models import Recurrence


def days_until_due(due_date: date, today: date) -> int:
    return (due_date - today).days


def next_after_completion(completed_at: date, interval_days: int) -> date:
    return completed_at + timedelta(days=interval_days)


def first_fixed_occurrence(recurrence: Recurrence, today: date) -> date:
    return _fixed_occurrence(recurrence, today, inclusive=True)


def next_fixed_occurrence(recurrence: Recurrence, reference: date) -> date:
    return _fixed_occurrence(recurrence, reference, inclusive=False)


def _fixed_occurrence(recurrence: Recurrence, reference: date, *, inclusive: bool) -> date:
    if recurrence.cron:
        return _cron_occurrence(recurrence.cron, reference, inclusive)
    if recurrence.preset == "every_n_days":
        return _every_n_days(recurrence.start_date, recurrence.interval_days, reference, inclusive)
    if recurrence.preset == "weekly":
        return _weekly(recurrence.weekdays or (), reference, inclusive)
    if recurrence.preset == "monthly":
        return _monthly(recurrence.day_of_month, reference, inclusive)
    if recurrence.preset == "yearly":
        return _yearly(recurrence.month, recurrence.day, reference, inclusive)
    raise ValueError(f"未知预设: {recurrence.preset}")


def _every_n_days(start: date, interval: int, reference: date, inclusive: bool) -> date:
    if reference <= start:
        if inclusive or reference < start:
            return start
        return start + timedelta(days=interval)
    delta = (reference - start).days
    candidate = start + timedelta(days=(delta // interval) * interval)
    if candidate < reference or (candidate == reference and not inclusive):
        candidate += timedelta(days=interval)
    return candidate


def _weekly(weekdays: tuple[int, ...], reference: date, inclusive: bool) -> date:
    for offset in range(0 if inclusive else 1, 8):
        candidate = reference + timedelta(days=offset)
        if candidate.isoweekday() in weekdays:
            return candidate
    raise ValueError("weekly 排期计算失败")


def _monthly(day_of_month: int, reference: date, inclusive: bool) -> date:
    year, month = reference.year, reference.month
    for _ in range(3):
        last_day = calendar.monthrange(year, month)[1]
        candidate = date(year, month, min(day_of_month, last_day))
        if candidate > reference or (inclusive and candidate == reference):
            return candidate
        month += 1
        if month == 13:
            year += 1
            month = 1
    raise ValueError("monthly 排期计算失败")


def _yearly(month: int, day: int, reference: date, inclusive: bool) -> date:
    year = reference.year
    for _ in range(3):
        last_day = calendar.monthrange(year, month)[1]
        candidate = date(year, month, min(day, last_day))
        if candidate > reference or (inclusive and candidate == reference):
            return candidate
        year += 1
    raise ValueError("yearly 排期计算失败")


def validate_cron(expression: str) -> None:
    try:
        croniter(expression, datetime.now())
    except (KeyError, ValueError) as err:
        raise ValueError(f"非法 cron 表达式: {expression}") from err


def validate_recurrence(recurrence: Recurrence) -> None:
    if recurrence.cron:
        validate_cron(recurrence.cron)


def _cron_occurrence(expression: str, reference: date, inclusive: bool) -> date:
    base = datetime.combine(reference, time.min)
    if inclusive:
        base = base.replace(hour=23, minute=59, second=59) - timedelta(days=1)
    iterator = croniter(expression, base)
    for _ in range(500):
        try:
            candidate = iterator.get_next(datetime).date()
        except (KeyError, OverflowError, ValueError) as err:
            raise ValueError(f"cron 没有可用排期: {expression}") from err
        if candidate > reference or (inclusive and candidate == reference):
            return candidate
    raise ValueError(f"cron 排期计算超过上限: {expression}")

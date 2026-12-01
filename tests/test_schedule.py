from datetime import date

import pytest

from custom_components.ha_chore.models import Recurrence
from custom_components.ha_chore.schedule import (
    days_until_due,
    first_fixed_occurrence,
    next_after_completion,
    next_fixed_occurrence,
)


def test_days_until_due():
    assert days_until_due(date(2026, 12, 8), date(2026, 12, 1)) == 7
    assert days_until_due(date(2026, 11, 29), date(2026, 12, 1)) == -2


def test_after_completion():
    assert next_after_completion(date(2026, 12, 1), 7) == date(2026, 12, 8)
    assert next_after_completion(date(2026, 12, 1), 90) == date(2027, 3, 1)


def test_every_n_days():
    rec = Recurrence.from_dict(
        {"type": "fixed", "preset": "every_n_days", "start_date": "2026-01-01", "interval_days": 10}
    )
    assert first_fixed_occurrence(rec, date(2026, 1, 1)) == date(2026, 1, 1)
    assert first_fixed_occurrence(rec, date(2026, 1, 2)) == date(2026, 1, 11)
    assert first_fixed_occurrence(rec, date(2025, 12, 20)) == date(2026, 1, 1)
    assert next_fixed_occurrence(rec, date(2026, 1, 11)) == date(2026, 1, 21)


def test_weekly():
    rec = Recurrence.from_dict({"type": "fixed", "preset": "weekly", "weekdays": [1, 4]})
    # 2026-12-01 是周二
    assert first_fixed_occurrence(rec, date(2026, 12, 1)) == date(2026, 12, 3)
    assert next_fixed_occurrence(rec, date(2026, 12, 3)) == date(2026, 12, 7)


def test_monthly_clamps_to_month_end():
    rec = Recurrence.from_dict({"type": "fixed", "preset": "monthly", "day_of_month": 31})
    assert first_fixed_occurrence(rec, date(2026, 2, 1)) == date(2026, 2, 28)
    assert next_fixed_occurrence(rec, date(2026, 2, 28)) == date(2026, 3, 31)
    assert next_fixed_occurrence(rec, date(2026, 3, 31)) == date(2026, 4, 30)


def test_yearly_leap_day():
    rec = Recurrence.from_dict({"type": "fixed", "preset": "yearly", "month": 2, "day": 29})
    assert first_fixed_occurrence(rec, date(2026, 1, 1)) == date(2026, 2, 28)
    assert next_fixed_occurrence(rec, date(2026, 2, 28)) == date(2027, 2, 28)
    assert next_fixed_occurrence(rec, date(2027, 2, 28)) == date(2028, 2, 29)


def test_unknown_preset_raises():
    rec = Recurrence(type="fixed", preset="unknown")
    with pytest.raises(ValueError):
        first_fixed_occurrence(rec, date(2026, 12, 1))

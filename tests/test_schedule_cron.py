from datetime import date

import pytest

from custom_components.ha_chore.models import Recurrence
from custom_components.ha_chore.schedule import (
    first_fixed_occurrence,
    next_fixed_occurrence,
    validate_cron,
    validate_recurrence,
)


def test_cron_monthly():
    rec = Recurrence.from_dict({"type": "fixed", "cron": "0 0 1 * *"})
    assert first_fixed_occurrence(rec, date(2026, 12, 1)) == date(2026, 12, 1)
    assert first_fixed_occurrence(rec, date(2026, 12, 2)) == date(2027, 1, 1)
    assert next_fixed_occurrence(rec, date(2027, 1, 1)) == date(2027, 2, 1)


def test_cron_weekly_ignores_time_fields():
    rec = Recurrence.from_dict({"type": "fixed", "cron": "30 9 * * 1"})
    assert first_fixed_occurrence(rec, date(2026, 12, 1)) == date(2026, 12, 7)
    assert next_fixed_occurrence(rec, date(2026, 12, 7)) == date(2026, 12, 14)


def test_invalid_cron_rejected():
    with pytest.raises(ValueError):
        validate_cron("bad")
    with pytest.raises(ValueError):
        validate_recurrence(Recurrence.from_dict({"type": "fixed", "cron": "99 99 99 99 99"}))

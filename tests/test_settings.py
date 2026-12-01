import pytest

from custom_components.ha_chore.settings import parse_days, parse_settings, parse_time


def test_parse_time():
    assert parse_time("09:00") == (9, 0)
    assert parse_time("23:59") == (23, 59)
    with pytest.raises(ValueError):
        parse_time("24:00")


def test_parse_days():
    assert parse_days("7,1") == (1, 7)
    assert parse_days([3, 1, 3]) == (1, 3)
    assert parse_days("") == ()
    with pytest.raises(ValueError):
        parse_days("-1,2")


def test_parse_settings_defaults():
    settings = parse_settings({})
    assert settings.check_hour == 9
    assert settings.check_minute == 0
    assert settings.before_days == (1, 7)
    assert settings.overdue_days == (1,)
    assert settings.history_limit == 0
    assert settings.startup_catch_up is True


def test_parse_settings_custom():
    settings = parse_settings(
        {
            "check_time": "08:30",
            "default_before_days": "3,1",
            "default_overdue_days": "2",
            "history_limit": 100,
            "startup_catch_up": False,
        }
    )
    assert (settings.check_hour, settings.check_minute) == (8, 30)
    assert settings.before_days == (1, 3)
    assert settings.overdue_days == (2,)
    assert settings.history_limit == 100
    assert settings.startup_catch_up is False

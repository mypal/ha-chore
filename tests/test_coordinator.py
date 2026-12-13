from datetime import UTC, date, datetime

from freezegun import freeze_time
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import CoreState

from custom_components.ha_chore.const import EVENT_COMPLETED, EVENT_DUE, EVENT_OVERDUE
from custom_components.ha_chore.coordinator import ChoreCoordinator
from custom_components.ha_chore.manager import ChoreManager
from custom_components.ha_chore.models import Reminders
from custom_components.ha_chore.settings import Settings
from custom_components.ha_chore.store import ChoreStore

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=UTC)


def make_settings(**overrides) -> Settings:
    values = {
        "check_hour": 9,
        "check_minute": 0,
        "before_days": (1, 7),
        "overdue_days": (1,),
        "history_limit": 0,
        "startup_catch_up": True,
    }
    values.update(overrides)
    return Settings(**values)


async def make_coordinator(hass, settings=None):
    await hass.config.async_set_time_zone("UTC")
    store = ChoreStore(hass)
    manager = ChoreManager({}, Reminders(before_days=(7, 1), overdue_days=(1,)))
    coordinator = ChoreCoordinator(hass, store, manager, settings or make_settings())
    return coordinator, store


async def test_setup_fires_due_event_once(hass):
    coordinator, _ = await make_coordinator(hass)
    await coordinator.manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        due_date="2026-12-01",
        now=NOW,
    )
    events = []
    hass.bus.async_listen(EVENT_DUE, lambda event: events.append(event))

    with freeze_time("2026-12-01 09:00:00+00:00"):
        await coordinator.async_setup()
    assert len(events) == 1
    assert events[0].data["name"] == "拖地"

    await coordinator.async_evaluate(today=date(2026, 12, 1))
    assert len(events) == 1
    # 注销 async_setup 注册的定时器，避免测试收尾时残留 timer。
    await coordinator.async_shutdown()


async def test_create_persists_and_complete_fires_event(hass):
    coordinator, store = await make_coordinator(hass)
    task = await coordinator.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=NOW,
    )
    assert (await store.async_load())[task.id].name == "拖地"

    completed = []
    hass.bus.async_listen(EVENT_COMPLETED, lambda event: completed.append(event))
    updated = await coordinator.async_complete(
        task.id, now=datetime(2026, 12, 5, 9, 0, tzinfo=UTC)
    )
    assert updated.due_date == date(2026, 12, 12)
    assert len(completed) == 1
    assert completed[0].data["deviation_days"] == -3
    assert (await store.async_load())[task.id].due_date == date(2026, 12, 12)


async def test_startup_suppresses_overdue_when_disabled(hass):
    coordinator, _ = await make_coordinator(hass, make_settings(startup_catch_up=False))
    task = await coordinator.manager.async_create(
        name="还信用卡",
        icon="mdi:credit-card",
        recurrence={"type": "fixed", "preset": "monthly", "day_of_month": 1},
        due_date="2026-11-01",
        now=NOW,
    )
    events = []
    hass.bus.async_listen(EVENT_OVERDUE, lambda event: events.append(event))

    with freeze_time("2026-12-01 09:00:00+00:00"):
        await coordinator.async_setup()
    assert events == []
    assert "overdue:1" in task.notified.keys
    # 注销 async_setup 注册的定时器，避免测试收尾时残留 timer。
    await coordinator.async_shutdown()


async def test_setup_defers_evaluation_until_ha_started(hass):
    coordinator, _ = await make_coordinator(hass)
    task = await coordinator.manager.async_create(
        name="芦丁鸡补粮",
        icon="mdi:bird",
        recurrence={"type": "after_completion", "interval_days": 7},
        due_date="2026-12-01",
        now=NOW,
    )
    events = []
    hass.bus.async_listen(EVENT_DUE, lambda event: events.append(event))

    hass.state = CoreState.starting
    try:
        with freeze_time("2026-12-01 09:00:00+00:00"):
            await coordinator.async_setup()
            assert events == []
            assert "due" not in task.notified.keys

            hass.state = CoreState.running
            hass.bus.async_fire(EVENT_HOMEASSISTANT_STARTED)
            await hass.async_block_till_done()
    finally:
        hass.state = CoreState.running
        await coordinator.async_shutdown()

    assert len(events) == 1
    assert events[0].data["name"] == "芦丁鸡补粮"
    assert "due" in task.notified.keys


async def test_setup_skips_evaluation_before_check_time(hass):
    coordinator, _ = await make_coordinator(hass)
    await hass.config.async_set_time_zone("Asia/Shanghai")
    task = await coordinator.manager.async_create(
        name="芦丁鸡补粮",
        icon="mdi:bird",
        recurrence={"type": "after_completion", "interval_days": 7},
        due_date="2026-12-01",
        now=NOW,
    )
    events = []
    hass.bus.async_listen(EVENT_DUE, lambda event: events.append(event))

    try:
        with freeze_time("2026-12-01 02:27:00+08:00"):
            await coordinator.async_setup()
        assert events == []
        assert "due" not in task.notified.keys

        with freeze_time("2026-12-01 09:00:00+08:00"):
            await coordinator._handle_check(datetime(2026, 12, 1, 1, 0, tzinfo=UTC))
        assert len(events) == 1
        assert events[0].data["name"] == "芦丁鸡补粮"
    finally:
        await coordinator.async_shutdown()


async def test_shutdown_unsubscribes_pending_started_listener(hass):
    coordinator, _ = await make_coordinator(hass)
    await coordinator.manager.async_create(
        name="芦丁鸡补粮",
        icon="mdi:bird",
        recurrence={"type": "after_completion", "interval_days": 7},
        due_date="2026-12-01",
        now=NOW,
    )
    events = []
    hass.bus.async_listen(EVENT_DUE, lambda event: events.append(event))

    hass.state = CoreState.starting
    try:
        with freeze_time("2026-12-01 09:00:00+00:00"):
            await coordinator.async_setup()
            await coordinator.async_shutdown()

            hass.state = CoreState.running
            hass.bus.async_fire(EVENT_HOMEASSISTANT_STARTED)
            await hass.async_block_till_done()
    finally:
        hass.state = CoreState.running

    assert events == []


async def test_evaluate_marks_overdue_and_fires_once(hass):
    coordinator, _ = await make_coordinator(hass)
    await coordinator.manager.async_create(
        name="还信用卡",
        icon="mdi:credit-card",
        recurrence={"type": "fixed", "preset": "monthly", "day_of_month": 1},
        due_date="2026-11-01",
        now=NOW,
    )
    events = []
    hass.bus.async_listen(EVENT_OVERDUE, lambda event: events.append(event))

    await coordinator.async_evaluate(today=date(2026, 12, 1))
    await coordinator.async_evaluate(today=date(2026, 12, 1))
    assert len(events) == 1
    assert events[0].data["days_overdue"] == 30


async def test_shutdown_cleans_timers_and_base_coordinator(hass):
    coordinator, _ = await make_coordinator(hass)
    await coordinator.async_setup()

    assert coordinator._unsub_timers
    assert coordinator._shutdown_requested is False

    await coordinator.async_shutdown()

    assert coordinator._unsub_timers == []
    # 覆盖基类清理：async_shutdown 必须调用 super()，置位关闭标记。
    assert coordinator._shutdown_requested is True

from datetime import UTC, datetime

import pycares
from freezegun import freeze_time
from homeassistant.helpers.dispatcher import async_dispatcher_send

from custom_components.ha_chore.const import DOMAIN, SIGNAL_UPDATED
from custom_components.ha_chore.coordinator import ChoreCoordinator
from custom_components.ha_chore.manager import ChoreManager
from custom_components.ha_chore.models import Reminders
from custom_components.ha_chore.settings import Settings
from custom_components.ha_chore.store import ChoreStore
from custom_components.ha_chore.websocket_api import async_register

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=UTC)

# pycares 5.x 会在首次创建 DNS 通道时启动一个常驻 daemon 线程；
# pytest-homeassistant-custom-component 的线程清理检查会把它误判为泄漏。
# 在模块导入阶段预热该线程，使检查快照时它已存在（环境依赖漂移的兼容处理）。
_PREWARM_DNS_THREAD = pycares.Channel()


async def setup_ws(hass, hass_ws_client):
    manager = ChoreManager({}, Reminders(before_days=(7, 1), overdue_days=(1,)))
    settings = Settings(9, 0, (1, 7), (1,), 0, True)
    coordinator = ChoreCoordinator(hass, ChoreStore(hass), manager, settings)
    hass.data[DOMAIN] = coordinator
    async_register(hass)
    return coordinator, await hass_ws_client(hass)


async def test_subscribe_sends_snapshot(hass, hass_ws_client):
    _, client = await setup_ws(hass, hass_ws_client)
    await client.send_json({"id": 1, "type": "ha_chore/subscribe"})
    message = await client.receive_json()
    assert message["type"] == "event"
    assert message["event"]["tasks"] == []


async def test_subscribe_uses_current_coordinator_after_reload(hass, hass_ws_client):
    _, client = await setup_ws(hass, hass_ws_client)
    await client.send_json({"id": 10, "type": "ha_chore/subscribe"})
    first = await client.receive_json()
    assert first["event"]["tasks"] == []

    # 模拟 reload：用新协调器替换 hass.data，旧协调器不再持有有效订阅。
    manager = ChoreManager({}, Reminders(before_days=(7, 1), overdue_days=(1,)))
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=NOW,
    )
    settings = Settings(9, 0, (1, 7), (1,), 0, True)
    replacement = ChoreCoordinator(hass, ChoreStore(hass), manager, settings)
    hass.data[DOMAIN] = replacement

    async_dispatcher_send(hass, SIGNAL_UPDATED)
    message = await client.receive_json(timeout=1)
    assert message["type"] == "event"
    assert [item["task_id"] for item in message["event"]["tasks"]] == [task.id]



async def test_create_get_complete_delete(hass, hass_ws_client):
    _, client = await setup_ws(hass, hass_ws_client)

    await client.send_json(
        {
            "id": 2,
            "type": "ha_chore/create",
            "name": "拖地",
            "recurrence": {"type": "after_completion", "interval_days": 7},
        }
    )
    message = await client.receive_json()
    assert message["success"] is True
    task_id = message["result"]["task"]["task_id"]

    await client.send_json({"id": 3, "type": "ha_chore/get", "task_id": task_id})
    message = await client.receive_json()
    assert message["result"]["stats"]["total"] == 0

    await client.send_json({"id": 4, "type": "ha_chore/complete", "task_id": task_id})
    message = await client.receive_json()
    assert message["success"] is True
    assert message["result"]["task"]["task_id"] == task_id

    await client.send_json({"id": 5, "type": "ha_chore/get", "task_id": task_id})
    message = await client.receive_json()
    assert message["result"]["stats"]["total"] == 1
    assert message["result"]["history_total"] == 1

    await client.send_json({"id": 6, "type": "ha_chore/delete", "task_id": task_id})
    message = await client.receive_json()
    assert message["result"] == {"deleted": task_id}


async def test_suggest_icon(hass, hass_ws_client):
    _, client = await setup_ws(hass, hass_ws_client)
    await client.send_json({"id": 6, "type": "ha_chore/suggest_icon", "name": "换滤芯"})
    message = await client.receive_json()
    assert message["result"]["icon"] == "mdi:water-filter"


async def test_invalid_recurrence_returns_error(hass, hass_ws_client):
    _, client = await setup_ws(hass, hass_ws_client)
    await client.send_json(
        {"id": 7, "type": "ha_chore/create", "name": "拖地", "recurrence": {"type": "bad"}}
    )
    message = await client.receive_json()
    assert message["success"] is False
    assert message["error"]["code"] == "invalid_format"


async def test_preview_complete(hass, hass_ws_client):
    coordinator, client = await setup_ws(hass, hass_ws_client)
    task = await coordinator.manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        due_date="2026-12-08",
        now=datetime(2026, 12, 1, 9, 0, tzinfo=UTC),
    )
    with freeze_time("2026-12-05 09:00:00+00:00"):
        await client.send_json(
            {
                "id": 8,
                "type": "ha_chore/preview_complete",
                "task_id": task.id,
                "completed_at": "2026-12-05",
            }
        )
        message = await client.receive_json()
    assert message["result"]["next_due"] == "2026-12-12"


async def test_preview_schedule(hass, hass_ws_client):
    _, client = await setup_ws(hass, hass_ws_client)
    with freeze_time("2026-12-01 09:00:00+00:00"):
        await client.send_json(
            {
                "id": 9,
                "type": "ha_chore/preview_schedule",
                "recurrence": {"type": "fixed", "preset": "monthly", "day_of_month": 5},
            }
        )
        message = await client.receive_json()
    assert message["result"]["next_due"] == "2026-12-05"

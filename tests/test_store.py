from datetime import date, datetime, timezone
from pathlib import Path

from custom_components.ha_chore.const import STORAGE_KEY
from custom_components.ha_chore.models import Notified, Recurrence, Task
from custom_components.ha_chore.store import ChoreStore

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


def make_task() -> Task:
    return Task(
        id="t1",
        name="拖地",
        icon="mdi:broom",
        category="家务",
        tags=["周末"],
        recurrence=Recurrence(type="after_completion", interval_days=7),
        due_date=date(2026, 12, 8),
        last_completed_at=date(2026, 12, 1),
        reminders=None,
        notified=Notified(cycle=date(2026, 12, 8)),
        created_at=NOW,
        updated_at=NOW,
    )


async def test_save_and_load_round_trip(hass):
    store = ChoreStore(hass)
    task = make_task()
    await store.async_save({task.id: task})
    loaded = await store.async_load()
    assert loaded == {task.id: task}


async def test_missing_file_returns_empty(hass):
    assert await ChoreStore(hass).async_load() == {}


async def test_corrupt_file_is_quarantined(hass):
    path = Path(hass.config.path(".storage", STORAGE_KEY))
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("{not-json", encoding="utf-8")

    assert await ChoreStore(hass).async_load() == {}
    quarantined = list(path.parent.glob(f"{path.name}.corrupt-*"))
    assert len(quarantined) == 1
    assert not path.exists()

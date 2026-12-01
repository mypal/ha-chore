# 周期任务集成（ha_chore）后端实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现 `ha_chore` Home Assistant 自定义集成的后端：任务数据模型、两类周期计算、持久化、实体、服务、事件、WebSocket API、配置流与自动化蓝图。完成后无需卡片即可通过服务、实体和事件完整使用。

**Architecture:** Python 领域层（`models / schedule / stats / notifications / manager`）保持纯函数与纯数据，便于单测；`store` 负责 JSON 持久化；`coordinator` 把领域层接入 HA 的每日定时器、事件总线与实体刷新；`services` 与 `websocket_api` 是两个并列入口，共享同一套 `coordinator` 写操作。

**Tech Stack:** Python 3.14、Home Assistant 2026.10+、`pytest-homeassistant-custom-component`、`croniter`、`ruff`。

## Global Constraints

- 域名为 `ha_chore`；存储 key 为 `ha_chore.tasks`；版本 `0.1.0`。
- 所有日期按 HA 本地时区处理，持久化为 ISO 日期字符串，不存 UTC 时间戳。
- 服务前缀 `ha_chore.`；事件前缀 `ha_chore_task_`；WebSocket 命令前缀 `ha_chore/`。
- 周期最小颗粒度为天；Cron 只使用日期部分，时分字段仅做语法校验。
- 第一类任务：`due = completed_at + interval_days`；第二类任务：`due = 下一个排期(严格晚于 max(当前 due, completed_at))`。
- 未知字段在迁移时保留；Store 损坏时隔离为 `.corrupt-<时间戳>` 并空数据启动。
- 中文注释与用户可见文案优先，代码标识符使用英文。
- 每个任务完成后提交；提交信息结尾附 `Co-Authored-By: Claude Code <noreply@anthropic.com>`。
- 使用 TDD：先写失败测试，再写最小实现，再跑测试与提交。

---

## 文件结构

| 文件 | 职责 |
|---|---|
| `custom_components/ha_chore/const.py` | 域名、默认配置、事件名、存储常量 |
| `custom_components/ha_chore/models.py` | `Task`、`Recurrence`、`Reminders`、`CompletionRecord`、`Notified` 与序列化 |
| `custom_components/ha_chore/schedule.py` | 两类任务的下次到期计算、预设与 cron 解析 |
| `custom_components/ha_chore/stats.py` | 统计口径计算 |
| `custom_components/ha_chore/notifications.py` | 纯函数事件判定、去重与补偿折叠 |
| `custom_components/ha_chore/store.py` | HA Store 持久化与损坏恢复 |
| `custom_components/ha_chore/manager.py` | 任务 CRUD、完成/撤销、监听器、写锁 |
| `custom_components/ha_chore/icon_suggestions.py` | 中文关键词 → MDI 图标 |
| `custom_components/ha_chore/settings.py` | 全局选项解析 |
| `custom_components/ha_chore/config_flow.py` | 配置流与选项流 |
| `custom_components/ha_chore/views.py` | 任务摘要、详情、快照序列化 |
| `custom_components/ha_chore/coordinator.py` | 定时器、事件判定、写操作包装、持久化 |
| `custom_components/ha_chore/sensor.py` | 每任务 sensor + 汇总 sensor |
| `custom_components/ha_chore/services.py` / `services.yaml` | 服务与 schema |
| `custom_components/ha_chore/websocket_api.py` | 卡片通道 |
| `custom_components/ha_chore/frontend.py` | 卡片静态资源注册与自动加载 |
| `custom_components/ha_chore/__init__.py` | setup / setup_entry / unload |
| `custom_components/ha_chore/translations/*.json` / `strings.json` | 配置流文案 |
| `custom_components/ha_chore/blueprints/automation/ha_chore/notify.yaml` | 提醒蓝图 |
| `tests/` | pytest 测试 |
| `pyproject.toml` / `requirements_test.txt` | 测试与 lint 配置 |

---

### Task 1: 项目骨架与测试基线

**Files:**
- Create: `custom_components/ha_chore/manifest.json`
- Create: `custom_components/ha_chore/const.py`
- Create: `custom_components/ha_chore/__init__.py`
- Create: `custom_components/ha_chore/www/.gitkeep`
- Create: `pyproject.toml`
- Create: `requirements_test.txt`
- Create: `tests/conftest.py`
- Test: `tests/test_manifest.py`

**Interfaces:**
- Consumes: 无
- Produces: `DOMAIN = "ha_chore"`、`VERSION = "0.1.0"`、pytest 测试基线

- [ ] **Step 1: 写失败测试**

```python
# tests/test_manifest.py
import json
from pathlib import Path

ROOT = Path(__file__).parents[1]
MANIFEST_PATH = ROOT / "custom_components" / "ha_chore" / "manifest.json"


def test_manifest_declares_domain_and_version():
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    assert manifest["domain"] == "ha_chore"
    assert manifest["version"] == "0.1.0"
    assert manifest["config_flow"] is True
    assert manifest["iot_class"] == "calculated"
    assert any(requirement.startswith("croniter") for requirement in manifest["requirements"])


def test_package_directories_exist():
    package = ROOT / "custom_components" / "ha_chore"
    assert (package / "__init__.py").is_file()
    assert (package / "www").is_dir()
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_manifest.py -q`

Expected: FAIL，报 `FileNotFoundError`（manifest 不存在）。

- [ ] **Step 3: 创建骨架文件**

```json
// custom_components/ha_chore/manifest.json
{
  "domain": "ha_chore",
  "name": "周期任务",
  "version": "0.1.0",
  "config_flow": true,
  "documentation": "https://github.com/mypal/ha-chore",
  "issue_tracker": "https://github.com/mypal/ha-chore/issues",
  "codeowners": ["@mypal"],
  "dependencies": ["http", "websocket_api", "frontend"],
  "iot_class": "calculated",
  "requirements": ["croniter>=2.0.0,<3.0.0"]
}
```

```python
# custom_components/ha_chore/const.py
"""周期任务集成的常量。"""

DOMAIN = "ha_chore"
VERSION = "0.1.0"

STORAGE_KEY = "ha_chore.tasks"
STORAGE_VERSION = 1

FRONTEND_URL = "/ha_chore_frontend/ha-chore-card.js"

CONF_CHECK_TIME = "check_time"
CONF_DEFAULT_BEFORE_DAYS = "default_before_days"
CONF_DEFAULT_OVERDUE_DAYS = "default_overdue_days"
CONF_HISTORY_LIMIT = "history_limit"
CONF_STARTUP_CATCH_UP = "startup_catch_up"

DEFAULT_CHECK_TIME = "09:00"
DEFAULT_BEFORE_DAYS = "7,1"
DEFAULT_OVERDUE_DAYS = "1"
DEFAULT_HISTORY_LIMIT = 0
DEFAULT_STARTUP_CATCH_UP = True

DEFAULT_OPTIONS = {
    CONF_CHECK_TIME: DEFAULT_CHECK_TIME,
    CONF_DEFAULT_BEFORE_DAYS: DEFAULT_BEFORE_DAYS,
    CONF_DEFAULT_OVERDUE_DAYS: DEFAULT_OVERDUE_DAYS,
    CONF_HISTORY_LIMIT: DEFAULT_HISTORY_LIMIT,
    CONF_STARTUP_CATCH_UP: DEFAULT_STARTUP_CATCH_UP,
}

EVENT_DUE = "ha_chore_task_due"
EVENT_REMINDER = "ha_chore_task_reminder"
EVENT_OVERDUE = "ha_chore_task_overdue"
EVENT_COMPLETED = "ha_chore_task_completed"

SERVICE_CREATE = "create"
SERVICE_UPDATE = "update"
SERVICE_DELETE = "delete"
SERVICE_COMPLETE = "complete"
SERVICE_UNDO_COMPLETE = "undo_complete"
```

```python
# custom_components/ha_chore/__init__.py
"""周期任务集成。"""
```

```toml
# pyproject.toml
[tool.pytest.ini_options]
testpaths = ["tests"]
asyncio_mode = "auto"

[tool.ruff]
line-length = 100
target-version = "py312"

[tool.ruff.lint]
select = ["E", "F", "I", "UP", "B"]
ignore = ["E501"]
```

```text
# requirements_test.txt
pytest-homeassistant-custom-component
croniter>=2.0.0,<3.0.0
freezegun
ruff
```

```python
# tests/conftest.py
import pytest

pytest_plugins = "pytest_homeassistant_custom_component"


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    yield
```

创建空文件 `custom_components/ha_chore/www/.gitkeep`。

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_manifest.py -q`

Expected: `2 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components tests pyproject.toml requirements_test.txt
git commit -m "chore: 初始化 ha_chore 集成骨架

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 2: 数据模型与序列化

**Files:**
- Create: `custom_components/ha_chore/models.py`
- Test: `tests/test_models.py`

**Interfaces:**
- Consumes: 无
- Produces:
  - `ModelError(ValueError)`
  - `Recurrence.from_dict(dict) -> Recurrence`、`Recurrence.to_dict() -> dict`、`Recurrence.summary -> str`
  - `Reminders(before_days: tuple[int, ...], overdue_days: tuple[int, ...])`
  - `Notified(cycle: date, keys: frozenset[str])`
  - `CompletionRecord`、`Task.from_dict(dict) -> Task`、`Task.to_dict() -> dict`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_models.py
from datetime import date, datetime, timezone

import pytest

from custom_components.ha_chore.models import (
    CompletionRecord,
    ModelError,
    Notified,
    Recurrence,
    Reminders,
    Task,
)

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


def make_task(**overrides):
    data = {
        "id": "t1",
        "name": "拖地",
        "icon": "mdi:broom",
        "category": "家务",
        "tags": ["周末"],
        "recurrence": {"type": "after_completion", "interval_days": 7},
        "due_date": "2026-12-08",
        "last_completed_at": "2026-12-01",
        "reminders": None,
        "notified": {"cycle": "2026-12-08", "keys": []},
        "created_at": NOW.isoformat(),
        "updated_at": NOW.isoformat(),
        "history": [],
    }
    data.update(overrides)
    return data


def test_task_round_trip():
    task = Task.from_dict(make_task())
    assert task.due_date == date(2026, 12, 8)
    assert task.recurrence.interval_days == 7
    assert Task.from_dict(task.to_dict()) == task


def test_recurrence_validation():
    with pytest.raises(ModelError):
        Recurrence.from_dict({"type": "fixed"})
    with pytest.raises(ModelError):
        Recurrence.from_dict({"type": "fixed", "preset": "monthly", "cron": "0 0 1 * *"})
    with pytest.raises(ModelError):
        Recurrence.from_dict({"type": "after_completion", "interval_days": 0})
    with pytest.raises(ModelError):
        Recurrence.from_dict({"type": "fixed", "preset": "weekly", "weekdays": []})
    with pytest.raises(ModelError):
        Recurrence.from_dict({"type": "fixed", "preset": "yearly", "month": 2, "day": 30})


def test_recurrence_summaries():
    assert Recurrence.from_dict({"type": "after_completion", "interval_days": 90}).summary == "每 90 天（按完成时间）"
    assert Recurrence.from_dict({"type": "fixed", "preset": "monthly", "day_of_month": 1}).summary == "每月 1 日"
    assert Recurrence.from_dict({"type": "fixed", "preset": "weekly", "weekdays": [1, 4]}).summary == "每周一、四"


def test_reminders_null_vs_empty():
    task = Task.from_dict(make_task(reminders={"before_days": [7], "overdue_days": []}))
    assert task.reminders == Reminders(before_days=(7,), overdue_days=())
    assert Task.from_dict(make_task(reminders=None)).reminders is None
    assert Reminders.from_dict({"before_days": [3, 1, 3], "overdue_days": [1]}) == Reminders((1, 3), (1,))


def test_completion_record_round_trip():
    record = CompletionRecord(
        id="r1",
        completed_at=date(2026, 12, 1),
        logged_at=NOW,
        due_date_at_completion=date(2026, 11, 30),
        deviation_days=1,
        retroactive=False,
        prev_due_date=date(2026, 11, 30),
        prev_last_completed_at=date(2026, 11, 1),
    )
    assert CompletionRecord.from_dict(record.to_dict()) == record


def test_notified_helpers():
    notified = Notified.from_dict({"cycle": "2026-12-08", "keys": ["due", "before:1"]})
    assert notified.cycle == date(2026, 12, 8)
    assert notified.keys == frozenset({"due", "before:1"})
    assert notified.to_dict()["keys"] == ["before:1", "due"]
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_models.py -q`

Expected: FAIL，报 `ModuleNotFoundError` 或 `ImportError`。

- [ ] **Step 3: 实现 models.py**

```python
"""任务、周期、提醒与完成记录的数据模型。"""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date, datetime
from typing import Any


class ModelError(ValueError):
    """数据模型校验错误。"""


def _as_date(value: Any, field_name: str) -> date:
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    if isinstance(value, str):
        try:
            return date.fromisoformat(value)
        except ValueError as err:
            raise ModelError(f"{field_name} 不是合法日期: {value}") from err
    raise ModelError(f"{field_name} 不是合法日期: {value!r}")


def _as_datetime(value: Any, field_name: str) -> datetime:
    if isinstance(value, datetime):
        return value
    if isinstance(value, str):
        try:
            return datetime.fromisoformat(value)
        except ValueError as err:
            raise ModelError(f"{field_name} 不是合法时间: {value}") from err
    raise ModelError(f"{field_name} 不是合法时间: {value!r}")


def _require_text(value: Any, field_name: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise ModelError(f"{field_name} 不能为空")
    return value.strip()


def _optional_text(value: Any, field_name: str) -> str | None:
    if value is None:
        return None
    if not isinstance(value, str):
        raise ModelError(f"{field_name} 必须是字符串")
    return value.strip() or None


def _as_tags(value: Any) -> list[str]:
    if value is None:
        return []
    if not isinstance(value, list) or any(not isinstance(tag, str) for tag in value):
        raise ModelError("tags 必须是字符串列表")
    result: list[str] = []
    for tag in value:
        tag = tag.strip()
        if tag and tag not in result:
            result.append(tag)
    return result


def _parse_days(value: Any, field_name: str) -> tuple[int, ...]:
    if value is None:
        value = []
    if not isinstance(value, list) or any(
        not isinstance(day, int) or isinstance(day, bool) for day in value
    ):
        raise ModelError(f"{field_name} 必须是整数列表")
    if any(day < 0 or day > 365 for day in value):
        raise ModelError(f"{field_name} 必须在 0-365 之间")
    return tuple(sorted(set(value)))


@dataclass(frozen=True)
class Recurrence:
    type: str
    interval_days: int | None = None
    preset: str | None = None
    start_date: date | None = None
    weekdays: tuple[int, ...] | None = None
    day_of_month: int | None = None
    month: int | None = None
    day: int | None = None
    cron: str | None = None

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Recurrence:
        if not isinstance(data, dict):
            raise ModelError("recurrence 必须是对象")
        type_ = data.get("type")
        if type_ == "after_completion":
            interval = data.get("interval_days")
            if not isinstance(interval, int) or isinstance(interval, bool) or interval < 1:
                raise ModelError("interval_days 必须是大于 0 的整数")
            return cls(type="after_completion", interval_days=interval)
        if type_ != "fixed":
            raise ModelError("周期类型必须是 after_completion 或 fixed")

        preset = data.get("preset")
        cron = data.get("cron")
        if bool(preset) == bool(cron):
            raise ModelError("固定周期必须且只能选择一种预设或 cron")
        if cron:
            if not isinstance(cron, str) or len(cron.split()) != 5:
                raise ModelError("cron 必须是 5 段表达式")
            return cls(type="fixed", cron=cron)
        if preset == "every_n_days":
            start = _as_date(data.get("start_date"), "start_date")
            interval = data.get("interval_days")
            if not isinstance(interval, int) or isinstance(interval, bool) or interval < 1:
                raise ModelError("interval_days 必须是大于 0 的整数")
            return cls(type="fixed", preset=preset, start_date=start, interval_days=interval)
        if preset == "weekly":
            weekdays = data.get("weekdays")
            if (
                not isinstance(weekdays, list)
                or not weekdays
                or any(
                    not isinstance(day, int) or isinstance(day, bool) or day < 1 or day > 7
                    for day in weekdays
                )
            ):
                raise ModelError("weekdays 必须是 1-7 的整数列表")
            return cls(type="fixed", preset=preset, weekdays=tuple(sorted(set(weekdays))))
        if preset == "monthly":
            day = data.get("day_of_month")
            if not isinstance(day, int) or isinstance(day, bool) or day < 1 or day > 31:
                raise ModelError("day_of_month 必须在 1-31 之间")
            return cls(type="fixed", preset=preset, day_of_month=day)
        if preset == "yearly":
            month = data.get("month")
            day = data.get("day")
            if not isinstance(month, int) or isinstance(month, bool) or month < 1 or month > 12:
                raise ModelError("month 必须在 1-12 之间")
            if not isinstance(day, int) or isinstance(day, bool) or day < 1 or day > 31:
                raise ModelError("day 必须在 1-31 之间")
            try:
                date(2000, month, day)
            except ValueError as err:
                raise ModelError("yearly 的月和日组合非法") from err
            return cls(type="fixed", preset=preset, month=month, day=day)
        raise ModelError(f"未知的预设: {preset}")

    def to_dict(self) -> dict[str, Any]:
        data: dict[str, Any] = {"type": self.type}
        if self.interval_days is not None:
            data["interval_days"] = self.interval_days
        if self.preset is not None:
            data["preset"] = self.preset
        if self.start_date is not None:
            data["start_date"] = self.start_date.isoformat()
        if self.weekdays is not None:
            data["weekdays"] = list(self.weekdays)
        if self.day_of_month is not None:
            data["day_of_month"] = self.day_of_month
        if self.month is not None:
            data["month"] = self.month
        if self.day is not None:
            data["day"] = self.day
        if self.cron is not None:
            data["cron"] = self.cron
        return data

    @property
    def summary(self) -> str:
        if self.type == "after_completion":
            return f"每 {self.interval_days} 天（按完成时间）"
        if self.cron:
            return f"cron: {self.cron}"
        if self.preset == "every_n_days":
            return f"每 {self.interval_days} 天"
        if self.preset == "weekly":
            names = "、".join("一二三四五六日"[day - 1] for day in self.weekdays or ())
            return f"每周{names}"
        if self.preset == "monthly":
            return f"每月 {self.day_of_month} 日"
        return f"每年 {self.month} 月 {self.day} 日"


@dataclass(frozen=True)
class Reminders:
    before_days: tuple[int, ...] = ()
    overdue_days: tuple[int, ...] = ()

    @classmethod
    def from_dict(cls, data: Any) -> Reminders:
        if not isinstance(data, dict):
            raise ModelError("reminders 必须是对象")
        return cls(
            before_days=_parse_days(data.get("before_days", []), "before_days"),
            overdue_days=_parse_days(data.get("overdue_days", []), "overdue_days"),
        )

    def to_dict(self) -> dict[str, list[int]]:
        return {
            "before_days": list(self.before_days),
            "overdue_days": list(self.overdue_days),
        }


@dataclass(frozen=True)
class Notified:
    cycle: date
    keys: frozenset[str] = frozenset()

    @classmethod
    def from_dict(cls, data: Any) -> Notified:
        if not isinstance(data, dict):
            raise ModelError("notified 必须是对象")
        cycle = _as_date(data.get("cycle"), "notified.cycle")
        keys = data.get("keys", [])
        if not isinstance(keys, list) or any(not isinstance(key, str) for key in keys):
            raise ModelError("notified.keys 必须是字符串列表")
        return cls(cycle=cycle, keys=frozenset(keys))

    def to_dict(self) -> dict[str, Any]:
        return {"cycle": self.cycle.isoformat(), "keys": sorted(self.keys)}


@dataclass(frozen=True)
class CompletionRecord:
    id: str
    completed_at: date
    logged_at: datetime
    due_date_at_completion: date
    deviation_days: int
    retroactive: bool
    prev_due_date: date
    prev_last_completed_at: date | None

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> CompletionRecord:
        if not isinstance(data, dict):
            raise ModelError("完成记录必须是对象")
        return cls(
            id=_require_text(data.get("id"), "history.id"),
            completed_at=_as_date(data.get("completed_at"), "history.completed_at"),
            logged_at=_as_datetime(data.get("logged_at"), "history.logged_at"),
            due_date_at_completion=_as_date(
                data.get("due_date_at_completion"), "history.due_date_at_completion"
            ),
            deviation_days=int(data.get("deviation_days")),
            retroactive=bool(data.get("retroactive", False)),
            prev_due_date=_as_date(data.get("prev_due_date"), "history.prev_due_date"),
            prev_last_completed_at=(
                _as_date(data["prev_last_completed_at"], "history.prev_last_completed_at")
                if data.get("prev_last_completed_at") is not None
                else None
            ),
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "completed_at": self.completed_at.isoformat(),
            "logged_at": self.logged_at.isoformat(),
            "due_date_at_completion": self.due_date_at_completion.isoformat(),
            "deviation_days": self.deviation_days,
            "retroactive": self.retroactive,
            "prev_due_date": self.prev_due_date.isoformat(),
            "prev_last_completed_at": (
                self.prev_last_completed_at.isoformat()
                if self.prev_last_completed_at is not None
                else None
            ),
        }


@dataclass
class Task:
    id: str
    name: str
    icon: str
    category: str | None
    tags: list[str]
    recurrence: Recurrence
    due_date: date
    last_completed_at: date | None
    reminders: Reminders | None
    notified: Notified
    created_at: datetime
    updated_at: datetime
    history: list[CompletionRecord] = field(default_factory=list)

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Task:
        if not isinstance(data, dict):
            raise ModelError("task 必须是对象")
        history_data = data.get("history", [])
        if not isinstance(history_data, list):
            raise ModelError("history 必须是列表")
        return cls(
            id=_require_text(data.get("id"), "id"),
            name=_require_text(data.get("name"), "name"),
            icon=_require_text(data.get("icon"), "icon"),
            category=_optional_text(data.get("category"), "category"),
            tags=_as_tags(data.get("tags")),
            recurrence=Recurrence.from_dict(data.get("recurrence")),
            due_date=_as_date(data.get("due_date"), "due_date"),
            last_completed_at=(
                _as_date(data["last_completed_at"], "last_completed_at")
                if data.get("last_completed_at") is not None
                else None
            ),
            reminders=(
                Reminders.from_dict(data["reminders"])
                if data.get("reminders") is not None
                else None
            ),
            notified=Notified.from_dict(data.get("notified")),
            created_at=_as_datetime(data.get("created_at"), "created_at"),
            updated_at=_as_datetime(data.get("updated_at"), "updated_at"),
            history=[CompletionRecord.from_dict(record) for record in history_data],
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "icon": self.icon,
            "category": self.category,
            "tags": list(self.tags),
            "recurrence": self.recurrence.to_dict(),
            "due_date": self.due_date.isoformat(),
            "last_completed_at": (
                self.last_completed_at.isoformat() if self.last_completed_at else None
            ),
            "reminders": self.reminders.to_dict() if self.reminders is not None else None,
            "notified": self.notified.to_dict(),
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
            "history": [record.to_dict() for record in self.history],
        }
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_models.py -q`

Expected: `6 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/models.py tests/test_models.py
git commit -m "feat: 添加任务数据模型与序列化

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 3: 两类任务与固定周期预设

**Files:**
- Create: `custom_components/ha_chore/schedule.py`
- Test: `tests/test_schedule.py`

**Interfaces:**
- Consumes: `Recurrence`
- Produces:
  - `days_until_due(due_date: date, today: date) -> int`
  - `next_after_completion(completed_at: date, interval_days: int) -> date`
  - `first_fixed_occurrence(recurrence: Recurrence, today: date) -> date`
  - `next_fixed_occurrence(recurrence: Recurrence, reference: date) -> date`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_schedule.py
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
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_schedule.py -q`

Expected: FAIL，报 `ModuleNotFoundError`。

- [ ] **Step 3: 实现 schedule.py（不含 cron）**

```python
"""周期排期计算，保持纯函数。"""
from __future__ import annotations

import calendar
from datetime import date, timedelta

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
        raise ValueError("cron 需要 Task 4 的实现")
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
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_schedule.py -q`

Expected: `7 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/schedule.py tests/test_schedule.py
git commit -m "feat: 实现两类任务与固定周期预设计算

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 4: Cron 表达式支持

**Files:**
- Modify: `custom_components/ha_chore/schedule.py`
- Test: `tests/test_schedule_cron.py`

**Interfaces:**
- Consumes: Task 3 的 `_fixed_occurrence`
- Produces:
  - `validate_cron(expression: str) -> None`
  - `validate_recurrence(recurrence: Recurrence) -> None`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_schedule_cron.py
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
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_schedule_cron.py -q`

Expected: FAIL，`ImportError: cannot import name 'validate_cron'`。

- [ ] **Step 3: 实现 cron 支持**

在 `schedule.py` 顶部把现有导入行替换为：

```python
from datetime import date, datetime, time, timedelta

from croniter import croniter

from .models import Recurrence
```

把 `_fixed_occurrence` 中的占位分支替换为：

```python
    if recurrence.cron:
        return _cron_occurrence(recurrence.cron, reference, inclusive)
```

在文件末尾追加：

```python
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
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_schedule_cron.py tests/test_schedule.py -q`

Expected: `10 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/schedule.py tests/test_schedule_cron.py
git commit -m "feat: 支持 cron 固定周期

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 5: 统计口径

**Files:**
- Create: `custom_components/ha_chore/stats.py`
- Test: `tests/test_stats.py`

**Interfaces:**
- Consumes: `CompletionRecord`
- Produces:
  - `Stats(total, on_time_rate, avg_deviation, current_streak, max_overdue, avg_interval, last_completed_at)`
  - `compute_stats(history: Sequence[CompletionRecord]) -> Stats`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_stats.py
from datetime import date, datetime, timezone

from custom_components.ha_chore.models import CompletionRecord
from custom_components.ha_chore.stats import compute_stats

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


def record(completed_at: date, deviation: int) -> CompletionRecord:
    return CompletionRecord(
        id=f"r-{completed_at.isoformat()}",
        completed_at=completed_at,
        logged_at=NOW,
        due_date_at_completion=completed_at,
        deviation_days=deviation,
        retroactive=False,
        prev_due_date=completed_at,
        prev_last_completed_at=None,
    )


def test_empty_history():
    stats = compute_stats([])
    assert stats.total == 0
    assert stats.on_time_rate is None
    assert stats.avg_deviation is None
    assert stats.current_streak == 0
    assert stats.max_overdue is None
    assert stats.avg_interval is None
    assert stats.last_completed_at is None


def test_stats_values():
    history = [
        record(date(2025, 9, 1), 0),
        record(date(2025, 10, 1), -2),
        record(date(2025, 11, 1), 5),
        record(date(2025, 12, 1), -1),
    ]
    stats = compute_stats(history)
    assert stats.total == 4
    assert stats.on_time_rate == 0.75
    assert stats.avg_deviation == 0.5
    assert stats.current_streak == 1
    assert stats.max_overdue == 5
    assert stats.avg_interval == 30.3
    assert stats.last_completed_at == date(2025, 12, 1)


def test_current_streak_counts_from_latest():
    history = [
        record(date(2025, 10, 1), -1),
        record(date(2025, 11, 1), 0),
        record(date(2025, 12, 1), -3),
        record(date(2025, 12, 8), -1),
    ]
    assert compute_stats(history).current_streak == 3
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_stats.py -q`

Expected: FAIL，`ModuleNotFoundError`。

- [ ] **Step 3: 实现 stats.py**

```python
"""由完成历史推导统计指标。"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from typing import Sequence

from .models import CompletionRecord


@dataclass(frozen=True)
class Stats:
    total: int
    on_time_rate: float | None
    avg_deviation: float | None
    current_streak: int
    max_overdue: int | None
    avg_interval: float | None
    last_completed_at: date | None


def compute_stats(history: Sequence[CompletionRecord]) -> Stats:
    total = len(history)
    if total == 0:
        return Stats(0, None, None, 0, None, None, None)

    on_time = sum(1 for record in history if record.deviation_days <= 0)
    avg_deviation = round(sum(record.deviation_days for record in history) / total, 1)

    streak = 0
    for record in reversed(history):
        if record.deviation_days > 0:
            break
        streak += 1

    overdue_values = [record.deviation_days for record in history if record.deviation_days > 0]
    max_overdue = max(overdue_values) if overdue_values else None

    dates = sorted(record.completed_at for record in history)
    avg_interval = (
        round((dates[-1] - dates[0]).days / (len(dates) - 1), 1) if len(dates) >= 2 else None
    )

    return Stats(
        total=total,
        on_time_rate=round(on_time / total, 3),
        avg_deviation=avg_deviation,
        current_streak=streak,
        max_overdue=max_overdue,
        avg_interval=avg_interval,
        last_completed_at=dates[-1],
    )
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_stats.py -q`

Expected: `3 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/stats.py tests/test_stats.py
git commit -m "feat: 添加任务统计口径

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 6: 事件判定、去重与补偿

**Files:**
- Create: `custom_components/ha_chore/notifications.py`
- Test: `tests/test_notifications.py`

**Interfaces:**
- Consumes: `Task`、`Reminders`、`Notified`
- Produces:
  - `PendingEvent(kind: str, days_before: int | None, days_overdue: int | None)`
  - `evaluate_notifications(task: Task, today: date, defaults: Reminders, *, suppress_overdue: bool = False) -> tuple[list[PendingEvent], Notified]`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_notifications.py
from datetime import date, datetime, timezone

from custom_components.ha_chore.models import Notified, Recurrence, Reminders, Task
from custom_components.ha_chore.notifications import evaluate_notifications

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


def make_task(due: date, reminders: Reminders | None = None, notified: Notified | None = None) -> Task:
    return Task(
        id="t1",
        name="拖地",
        icon="mdi:broom",
        category=None,
        tags=[],
        recurrence=Recurrence(type="after_completion", interval_days=7),
        due_date=due,
        last_completed_at=None,
        reminders=reminders,
        notified=notified or Notified(cycle=due),
        created_at=NOW,
        updated_at=NOW,
    )


def test_before_due_and_overdue():
    task = make_task(date(2026, 12, 8), Reminders(before_days=(1, 7), overdue_days=(1,)))
    events, _ = evaluate_notifications(task, date(2026, 12, 7), Reminders())
    assert [(event.kind, event.days_before) for event in events] == [("reminder", 1)]

    events, _ = evaluate_notifications(task, date(2026, 12, 8), Reminders())
    assert [event.kind for event in events] == ["due"]

    events, _ = evaluate_notifications(task, date(2026, 12, 9), Reminders())
    assert [(event.kind, event.days_overdue) for event in events] == [("overdue", 1)]


def test_before_only_fires_on_exact_day():
    task = make_task(date(2026, 12, 8), Reminders(before_days=(1,), overdue_days=()))
    events, _ = evaluate_notifications(task, date(2026, 12, 6), Reminders())
    assert events == []


def test_overdue_collapses_and_marks_all_offsets():
    task = make_task(date(2026, 12, 1), Reminders(before_days=(), overdue_days=(1, 3)))
    events, notified = evaluate_notifications(task, date(2026, 12, 6), Reminders())
    assert len(events) == 1
    assert events[0].days_overdue == 5
    assert notified.keys == frozenset({"overdue:1", "overdue:3"})


def test_dedupe_within_same_cycle():
    task = make_task(date(2026, 12, 8), Reminders(before_days=(1,), overdue_days=()))
    events, notified = evaluate_notifications(task, date(2026, 12, 7), Reminders())
    assert len(events) == 1
    task.notified = notified
    events, _ = evaluate_notifications(task, date(2026, 12, 7), Reminders())
    assert events == []


def test_cycle_change_resets_keys():
    task = make_task(
        date(2026, 12, 8),
        Reminders(before_days=(), overdue_days=()),
        Notified(cycle=date(2026, 12, 1), keys=frozenset({"due"})),
    )
    events, notified = evaluate_notifications(task, date(2026, 12, 8), Reminders())
    assert [event.kind for event in events] == ["due"]
    assert notified.cycle == date(2026, 12, 8)


def test_suppress_overdue_marks_without_firing():
    task = make_task(date(2026, 12, 1), Reminders(before_days=(), overdue_days=(1,)))
    events, notified = evaluate_notifications(
        task, date(2026, 12, 3), Reminders(), suppress_overdue=True
    )
    assert events == []
    assert notified.keys == frozenset({"overdue:1"})


def test_null_reminders_inherit_defaults():
    task = make_task(date(2026, 12, 8), None)
    events, _ = evaluate_notifications(
        task, date(2026, 12, 7), Reminders(before_days=(1,), overdue_days=())
    )
    assert [event.kind for event in events] == ["reminder"]
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_notifications.py -q`

Expected: FAIL，`ModuleNotFoundError`。

- [ ] **Step 3: 实现 notifications.py**

```python
"""事件判定：根据任务状态与提醒配置计算本次应发的事件。"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date

from .models import Notified, Reminders, Task


@dataclass(frozen=True)
class PendingEvent:
    kind: str
    days_before: int | None = None
    days_overdue: int | None = None


def evaluate_notifications(
    task: Task,
    today: date,
    defaults: Reminders,
    *,
    suppress_overdue: bool = False,
) -> tuple[list[PendingEvent], Notified]:
    reminders = task.reminders if task.reminders is not None else defaults
    delta = (task.due_date - today).days
    keys = set(task.notified.keys) if task.notified.cycle == task.due_date else set()
    events: list[PendingEvent] = []

    for days_before in sorted(reminders.before_days, reverse=True):
        key = f"before:{days_before}"
        if delta == days_before and key not in keys:
            events.append(PendingEvent(kind="reminder", days_before=days_before))
            keys.add(key)

    if delta == 0 and "due" not in keys:
        events.append(PendingEvent(kind="due"))
        keys.add("due")

    overdue_days = -delta if delta < 0 else 0
    applicable = [
        offset
        for offset in reminders.overdue_days
        if overdue_days >= offset and f"overdue:{offset}" not in keys
    ]
    if applicable:
        keys.update(f"overdue:{offset}" for offset in applicable)
        if not suppress_overdue:
            events.append(PendingEvent(kind="overdue", days_overdue=overdue_days))

    return events, Notified(cycle=task.due_date, keys=frozenset(keys))
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_notifications.py -q`

Expected: `7 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/notifications.py tests/test_notifications.py
git commit -m "feat: 实现事件判定与去重

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 7: 持久化与损坏恢复

**Files:**
- Create: `custom_components/ha_chore/store.py`
- Test: `tests/test_store.py`

**Interfaces:**
- Consumes: `Task`、`STORAGE_KEY`、`STORAGE_VERSION`
- Produces:
  - `ChoreStore(hass)`
  - `async_load() -> dict[str, Task]`
  - `async_save(tasks: dict[str, Task]) -> None`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_store.py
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
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_store.py -q`

Expected: FAIL，`ModuleNotFoundError`。

- [ ] **Step 3: 实现 store.py**

```python
"""HA Store 持久化。"""
from __future__ import annotations

import logging
import time
from pathlib import Path

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import STORAGE_KEY, STORAGE_VERSION
from .models import ModelError, Task

_LOGGER = logging.getLogger(__name__)


class ChoreStore:
    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._store = Store(hass, STORAGE_VERSION, STORAGE_KEY)

    async def async_load(self) -> dict[str, Task]:
        raw = await self._store.async_load()
        if raw is None:
            if Path(self._store.path).exists():
                await self._quarantine()
            return {}
        try:
            tasks_data = raw["tasks"]
            if not isinstance(tasks_data, dict):
                raise ModelError("tasks 必须是对象")
            return {
                task_id: Task.from_dict(task_data)
                for task_id, task_data in tasks_data.items()
            }
        except (KeyError, ModelError, TypeError, ValueError) as err:
            _LOGGER.error("任务数据损坏，已隔离: %s", err)
            await self._quarantine()
            return {}

    async def async_save(self, tasks: dict[str, Task]) -> None:
        await self._store.async_save(
            {
                "version": STORAGE_VERSION,
                "tasks": {task_id: task.to_dict() for task_id, task in tasks.items()},
            }
        )

    async def _quarantine(self) -> None:
        path = Path(self._store.path)
        if not path.exists():
            return
        target = path.with_name(f"{path.name}.corrupt-{int(time.time())}")
        await self.hass.async_add_executor_job(path.rename, target)
        _LOGGER.warning("已将损坏的任务存储移动到 %s", target)
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_store.py -q`

Expected: `3 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/store.py tests/test_store.py
git commit -m "feat: 添加任务持久化与损坏恢复

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 8: 任务管理器（创建、更新、删除）

**Files:**
- Create: `custom_components/ha_chore/manager.py`
- Test: `tests/test_manager_crud.py`

**Interfaces:**
- Consumes: `Task`、`Recurrence`、`Reminders`、`Notified`、`schedule`
- Produces:
  - `TaskNotFoundError(KeyError)`、`ValidationError(ValueError)`
  - `ChoreManager(tasks: dict[str, Task], defaults: Reminders, history_limit: int = 0)`
  - `async_create(...) -> Task`、`async_update(...) -> Task`、`async_delete(...) -> Task`
  - `add_listener(listener) -> Callable[[], None]`、`get(task_id)`、`resolve_reminders(task)`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_manager_crud.py
from datetime import date, datetime, timezone

import pytest

from custom_components.ha_chore.manager import ChoreManager, TaskNotFoundError, ValidationError
from custom_components.ha_chore.models import Recurrence, Reminders

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


def make_manager() -> ChoreManager:
    return ChoreManager({}, Reminders(before_days=(7, 1), overdue_days=(1,)))


async def test_create_after_completion_defaults_to_today():
    manager = make_manager()
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=NOW,
    )
    assert task.last_completed_at == date(2026, 12, 1)
    assert task.due_date == date(2026, 12, 8)
    assert task.notified.cycle == task.due_date


async def test_create_after_completion_with_past_baseline():
    manager = make_manager()
    task = await manager.async_create(
        name="换滤芯",
        icon="mdi:water-filter",
        recurrence={"type": "after_completion", "interval_days": 90},
        last_completed_at="2026-09-21",
        now=NOW,
    )
    assert task.due_date == date(2026, 12, 20)


async def test_create_fixed_monthly_and_explicit_due():
    manager = make_manager()
    task = await manager.async_create(
        name="还信用卡",
        icon="mdi:credit-card",
        recurrence={"type": "fixed", "preset": "monthly", "day_of_month": 1},
        now=NOW,
    )
    assert task.due_date == date(2026, 12, 1)

    override = await manager.async_create(
        name="体检",
        icon="mdi:stethoscope",
        recurrence={"type": "fixed", "preset": "monthly", "day_of_month": 15},
        due_date="2027-01-20",
        now=NOW,
    )
    assert override.due_date == date(2027, 1, 20)


async def test_create_rejects_future_baseline():
    manager = make_manager()
    with pytest.raises(ValidationError):
        await manager.async_create(
            name="拖地",
            icon="mdi:broom",
            recurrence={"type": "after_completion", "interval_days": 7},
            last_completed_at="2026-12-02",
            now=NOW,
        )


async def test_update_metadata_does_not_change_due():
    manager = make_manager()
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=NOW,
    )
    updated = await manager.async_update(
        task.id,
        name="拖地（客厅）",
        category="家务",
        tags=["周末", "家务"],
        reminders=Reminders(before_days=(3,), overdue_days=()),
        now=NOW,
    )
    assert updated.due_date == task.due_date
    assert updated.name == "拖地（客厅）"
    assert updated.tags == ["周末", "家务"]
    assert updated.reminders == Reminders(before_days=(3,), overdue_days=())


async def test_update_recurrence_recomputes_due():
    manager = make_manager()
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        last_completed_at="2026-11-20",
        now=NOW,
    )
    assert task.due_date == date(2026, 11, 27)
    updated = await manager.async_update(
        task.id,
        recurrence=Recurrence.from_dict({"type": "after_completion", "interval_days": 14}),
        now=NOW,
    )
    assert updated.due_date == date(2026, 12, 4)


async def test_update_explicit_due_wins_and_resets_notified():
    manager = make_manager()
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=NOW,
    )
    updated = await manager.async_update(task.id, due_date="2027-01-01", now=NOW)
    assert updated.due_date == date(2027, 1, 1)
    assert updated.notified.cycle == date(2027, 1, 1)
    assert updated.notified.keys == frozenset()


async def test_delete_and_listener():
    manager = make_manager()
    calls = []
    manager.add_listener(lambda: calls.append("changed"))
    task = await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=NOW,
    )
    await manager.async_delete(task.id)
    assert manager.list_tasks() == []
    assert calls == ["changed", "changed"]
    with pytest.raises(TaskNotFoundError):
        manager.get(task.id)
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_manager_crud.py -q`

Expected: FAIL，`ModuleNotFoundError`。

- [ ] **Step 3: 实现 manager.py（CRUD 部分）**

```python
"""任务管理器：纯领域逻辑，不直接依赖 HA。"""
from __future__ import annotations

import asyncio
from collections.abc import Callable
from datetime import date, datetime
from uuid import uuid4

from .models import ModelError, Notified, Recurrence, Reminders, Task
from .schedule import (
    first_fixed_occurrence,
    next_after_completion,
    validate_recurrence,
)

_UNSET = object()


class TaskNotFoundError(KeyError):
    """任务不存在。"""


class ValidationError(ValueError):
    """任务参数校验失败。"""


def _to_date(value: date | str, field_name: str) -> date:
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    try:
        return date.fromisoformat(value)
    except (TypeError, ValueError) as err:
        raise ValidationError(f"{field_name} 不是合法日期") from err


def _to_reminders(value: Reminders | dict | None) -> Reminders | None:
    if value is None or isinstance(value, Reminders):
        return value
    try:
        return Reminders.from_dict(value)
    except ModelError as err:
        raise ValidationError(str(err)) from err


class ChoreManager:
    def __init__(
        self,
        tasks: dict[str, Task],
        defaults: Reminders,
        history_limit: int = 0,
    ) -> None:
        self.tasks = tasks
        self.defaults = defaults
        self._history_limit = history_limit
        self._lock = asyncio.Lock()
        self._listeners: set[Callable[[], None]] = set()

    @property
    def lock(self) -> asyncio.Lock:
        return self._lock

    def add_listener(self, listener: Callable[[], None]) -> Callable[[], None]:
        self._listeners.add(listener)

        def remove() -> None:
            self._listeners.discard(listener)

        return remove

    def _notify(self) -> None:
        for listener in list(self._listeners):
            listener()

    def get(self, task_id: str) -> Task:
        try:
            return self.tasks[task_id]
        except KeyError as err:
            raise TaskNotFoundError(task_id) from err

    def list_tasks(self) -> list[Task]:
        return list(self.tasks.values())

    def resolve_reminders(self, task: Task) -> Reminders:
        return task.reminders if task.reminders is not None else self.defaults

    async def async_create(
        self,
        *,
        name: str,
        icon: str,
        recurrence: Recurrence | dict,
        category: str | None = None,
        tags: list[str] | None = None,
        last_completed_at: date | str | None = None,
        due_date: date | str | None = None,
        reminders: Reminders | dict | None = None,
        now: datetime | None = None,
    ) -> Task:
        async with self._lock:
            now = now or datetime.now().astimezone()
            today = now.date()
            name = name.strip()
            icon = icon.strip()
            if not name:
                raise ValidationError("任务名称不能为空")
            if not icon:
                raise ValidationError("任务图标不能为空")

            try:
                rec = (
                    Recurrence.from_dict(recurrence)
                    if isinstance(recurrence, dict)
                    else recurrence
                )
            except ModelError as err:
                raise ValidationError(str(err)) from err
            try:
                validate_recurrence(rec)
            except ValueError as err:
                raise ValidationError(str(err)) from err

            baseline = _to_date(last_completed_at, "last_completed_at") if last_completed_at else None
            if baseline is not None and baseline > today:
                raise ValidationError("上次完成日期不能晚于今天")

            explicit_due = _to_date(due_date, "due_date") if due_date else None
            if explicit_due is not None:
                due = explicit_due
            elif rec.type == "after_completion":
                baseline = baseline or today
                due = next_after_completion(baseline, rec.interval_days)
            else:
                due = first_fixed_occurrence(rec, today)

            task = Task(
                id=uuid4().hex,
                name=name,
                icon=icon,
                category=category.strip() if category else None,
                tags=list(dict.fromkeys(tags or [])),
                recurrence=rec,
                due_date=due,
                last_completed_at=baseline,
                reminders=_to_reminders(reminders),
                notified=Notified(cycle=due),
                created_at=now,
                updated_at=now,
            )
            self.tasks[task.id] = task
            self._notify()
            return task

    async def async_update(
        self,
        task_id: str,
        *,
        name: str | None = None,
        icon: str | None = None,
        category: str | None | object = _UNSET,
        tags: list[str] | None = None,
        recurrence: Recurrence | dict | None = None,
        due_date: date | str | None = None,
        reminders: Reminders | dict | None | object = _UNSET,
        now: datetime | None = None,
    ) -> Task:
        async with self._lock:
            task = self.get(task_id)
            now = now or datetime.now().astimezone()
            today = now.date()

            if name is not None:
                name = name.strip()
                if not name:
                    raise ValidationError("任务名称不能为空")
                task.name = name
            if icon is not None:
                icon = icon.strip()
                if not icon:
                    raise ValidationError("任务图标不能为空")
                task.icon = icon
            if category is not _UNSET:
                task.category = category.strip() if isinstance(category, str) and category.strip() else None
            if tags is not None:
                task.tags = list(dict.fromkeys(tag.strip() for tag in tags if tag.strip()))
            if reminders is not _UNSET:
                task.reminders = _to_reminders(reminders)

            rec_changed = False
            if recurrence is not None:
                try:
                    rec = (
                        Recurrence.from_dict(recurrence)
                        if isinstance(recurrence, dict)
                        else recurrence
                    )
                    validate_recurrence(rec)
                except (ModelError, ValueError) as err:
                    raise ValidationError(str(err)) from err
                task.recurrence = rec
                rec_changed = True

            new_due: date | None = None
            if due_date is not None:
                new_due = _to_date(due_date, "due_date")
            elif rec_changed:
                if task.recurrence.type == "after_completion":
                    task.last_completed_at = task.last_completed_at or today
                    new_due = next_after_completion(
                        task.last_completed_at, task.recurrence.interval_days
                    )
                else:
                    new_due = first_fixed_occurrence(task.recurrence, today)

            if new_due is not None and new_due != task.due_date:
                task.due_date = new_due
                task.notified = Notified(cycle=new_due)

            task.updated_at = now
            self._notify()
            return task

    async def async_delete(self, task_id: str) -> Task:
        async with self._lock:
            task = self.get(task_id)
            del self.tasks[task_id]
            self._notify()
            return task
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_manager_crud.py -q`

Expected: `9 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/manager.py tests/test_manager_crud.py
git commit -m "feat: 实现任务创建、更新与删除

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 9: 完成任务、补录与撤销

**Files:**
- Modify: `custom_components/ha_chore/manager.py`
- Test: `tests/test_manager_complete.py`

**Interfaces:**
- Consumes: Task 8 的 `ChoreManager`、`TaskNotFoundError`、`ValidationError`
- Produces:
  - `async_complete(task_id, completed_at: date | str | None = None, now: datetime | None = None) -> Task`
  - `async_undo_complete(task_id, now: datetime | None = None) -> Task`
  - `preview_complete(task_id, completed_at: date | str | None = None, now: datetime | None = None) -> date`
  - `preview_schedule(recurrence: Recurrence | dict, last_completed_at: date | str | None = None, now: datetime | None = None) -> date`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_manager_complete.py
from datetime import date, datetime, timezone

import pytest

from custom_components.ha_chore.manager import ChoreManager, ValidationError
from custom_components.ha_chore.models import Reminders

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


def make_manager(history_limit: int = 0) -> ChoreManager:
    return ChoreManager({}, Reminders(before_days=(7, 1), overdue_days=(1,)), history_limit)


async def make_after_completion(manager, now=NOW):
    return await manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        now=now,
    )


async def make_monthly(manager, now):
    return await manager.async_create(
        name="还信用卡",
        icon="mdi:credit-card",
        recurrence={"type": "fixed", "preset": "monthly", "day_of_month": 1},
        now=now,
    )


async def test_complete_early_recomputes_from_completion():
    manager = make_manager()
    task = await make_after_completion(manager)
    updated = await manager.async_complete(
        task.id, now=datetime(2026, 12, 5, 9, 0, tzinfo=timezone.utc)
    )
    record = updated.history[-1]
    assert updated.due_date == date(2026, 12, 12)
    assert updated.last_completed_at == date(2026, 12, 5)
    assert record.deviation_days == -3
    assert record.retroactive is False


async def test_complete_late_recomputes_from_completion():
    manager = make_manager()
    task = await make_after_completion(manager)
    updated = await manager.async_complete(
        task.id, now=datetime(2026, 12, 10, 9, 0, tzinfo=timezone.utc)
    )
    assert updated.due_date == date(2026, 12, 17)
    assert updated.history[-1].deviation_days == 2


async def test_fixed_completed_early_keeps_schedule():
    manager = make_manager()
    task = await make_monthly(manager, datetime(2026, 11, 28, 9, 0, tzinfo=timezone.utc))
    assert task.due_date == date(2026, 12, 1)
    updated = await manager.async_complete(
        task.id, now=datetime(2026, 11, 28, 9, 0, tzinfo=timezone.utc)
    )
    assert updated.due_date == date(2027, 1, 1)
    assert updated.history[-1].deviation_days == -3


async def test_fixed_overdue_multiple_periods_skips_to_next_future():
    manager = make_manager()
    task = await make_monthly(manager, datetime(2026, 10, 1, 9, 0, tzinfo=timezone.utc))
    assert task.due_date == date(2026, 10, 1)
    updated = await manager.async_complete(
        task.id, now=datetime(2026, 12, 3, 9, 0, tzinfo=timezone.utc)
    )
    assert updated.due_date == date(2027, 1, 1)
    assert updated.history[-1].deviation_days == 63


async def test_retroactive_completion_and_future_rejection():
    manager = make_manager()
    task = await make_after_completion(manager)
    updated = await manager.async_complete(
        task.id,
        completed_at="2026-12-02",
        now=datetime(2026, 12, 10, 9, 0, tzinfo=timezone.utc),
    )
    assert updated.history[-1].retroactive is True
    assert updated.due_date == date(2026, 12, 9)

    with pytest.raises(ValidationError):
        await manager.async_complete(
            task.id,
            completed_at="2026-12-11",
            now=datetime(2026, 12, 10, 9, 0, tzinfo=timezone.utc),
        )


async def test_retroactive_rejects_before_last_completion():
    manager = make_manager()
    task = await manager.async_create(
        name="换滤芯",
        icon="mdi:water-filter",
        recurrence={"type": "after_completion", "interval_days": 90},
        last_completed_at="2026-11-20",
        now=NOW,
    )
    with pytest.raises(ValidationError):
        await manager.async_complete(
            task.id,
            completed_at="2026-11-19",
            now=datetime(2026, 12, 5, 9, 0, tzinfo=timezone.utc),
        )


async def test_undo_restores_previous_state():
    manager = make_manager()
    task = await make_after_completion(manager)
    original_due = task.due_date
    original_last = task.last_completed_at
    await manager.async_complete(task.id, now=datetime(2026, 12, 5, 9, 0, tzinfo=timezone.utc))
    restored = await manager.async_undo_complete(
        task.id, now=datetime(2026, 12, 5, 10, 0, tzinfo=timezone.utc)
    )
    assert restored.due_date == original_due
    assert restored.last_completed_at == original_last
    assert restored.history == []


async def test_undo_without_history_raises():
    manager = make_manager()
    task = await make_after_completion(manager)
    with pytest.raises(ValidationError):
        await manager.async_undo_complete(task.id)


async def test_history_limit_prunes_oldest():
    manager = make_manager(history_limit=2)
    task = await make_after_completion(manager)
    await manager.async_complete(task.id, now=datetime(2026, 12, 1, 10, 0, tzinfo=timezone.utc))
    await manager.async_complete(task.id, now=datetime(2026, 12, 2, 10, 0, tzinfo=timezone.utc))
    await manager.async_complete(task.id, now=datetime(2026, 12, 3, 10, 0, tzinfo=timezone.utc))
    assert len(task.history) == 2
    assert [record.completed_at for record in task.history] == [
        date(2026, 12, 2),
        date(2026, 12, 3),
    ]


async def test_preview_complete_does_not_mutate():
    manager = make_manager()
    task = await make_after_completion(manager)
    preview = manager.preview_complete(
        task.id,
        completed_at="2026-12-05",
        now=datetime(2026, 12, 5, 9, 0, tzinfo=timezone.utc),
    )
    assert preview == date(2026, 12, 12)
    assert task.due_date == date(2026, 12, 8)
    assert task.history == []


def test_preview_schedule_without_task():
    manager = make_manager()
    now = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)
    assert manager.preview_schedule(
        {"type": "after_completion", "interval_days": 7},
        last_completed_at="2026-12-01",
        now=now,
    ) == date(2026, 12, 8)
    assert manager.preview_schedule(
        {"type": "fixed", "preset": "monthly", "day_of_month": 5},
        now=now,
    ) == date(2026, 12, 5)
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_manager_complete.py -q`

Expected: FAIL，`AttributeError: 'ChoreManager' object has no attribute 'async_complete'`。

- [ ] **Step 3: 扩展 manager.py**

在导入中加入 `CompletionRecord` 与 `next_fixed_occurrence`：

```python
from .models import CompletionRecord, ModelError, Notified, Recurrence, Reminders, Task
from .schedule import (
    first_fixed_occurrence,
    next_after_completion,
    next_fixed_occurrence,
    validate_recurrence,
)
```

在 `ChoreManager` 内追加：

```python
    def _prune_history(self, task: Task) -> None:
        if self._history_limit and len(task.history) > self._history_limit:
            task.history = task.history[-self._history_limit :]

    async def async_complete(
        self,
        task_id: str,
        completed_at: date | str | None = None,
        now: datetime | None = None,
    ) -> Task:
        async with self._lock:
            task = self.get(task_id)
            now = now or datetime.now().astimezone()
            today = now.date()
            done = _to_date(completed_at, "completed_at") if completed_at else today

            if done > today:
                raise ValidationError("完成日期不能晚于今天")
            if (
                task.recurrence.type == "after_completion"
                and task.last_completed_at is not None
                and done < task.last_completed_at
            ):
                raise ValidationError("补录日期不能早于上一次完成日期")

            record = CompletionRecord(
                id=uuid4().hex,
                completed_at=done,
                logged_at=now,
                due_date_at_completion=task.due_date,
                deviation_days=(done - task.due_date).days,
                retroactive=done < today,
                prev_due_date=task.due_date,
                prev_last_completed_at=task.last_completed_at,
            )
            task.history.append(record)
            task.last_completed_at = done

            if task.recurrence.type == "after_completion":
                task.due_date = next_after_completion(done, task.recurrence.interval_days)
            else:
                task.due_date = next_fixed_occurrence(
                    task.recurrence, max(task.due_date, done)
                )

            task.notified = Notified(cycle=task.due_date)
            task.updated_at = now
            self._prune_history(task)
            self._notify()
            return task

    async def async_undo_complete(
        self,
        task_id: str,
        now: datetime | None = None,
    ) -> Task:
        async with self._lock:
            task = self.get(task_id)
            if not task.history:
                raise ValidationError("没有可撤销的完成记录")
            record = task.history.pop()
            task.due_date = record.prev_due_date
            task.last_completed_at = record.prev_last_completed_at
            task.notified = Notified(cycle=task.due_date)
            task.updated_at = now or datetime.now().astimezone()
            self._notify()
            return task

    def preview_complete(
        self,
        task_id: str,
        completed_at: date | str | None = None,
        now: datetime | None = None,
    ) -> date:
        task = self.get(task_id)
        today = (now or datetime.now().astimezone()).date()
        done = _to_date(completed_at, "completed_at") if completed_at else today
        if done > today:
            raise ValidationError("完成日期不能晚于今天")
        if task.recurrence.type == "after_completion":
            return next_after_completion(done, task.recurrence.interval_days)
        return next_fixed_occurrence(task.recurrence, max(task.due_date, done))

    def preview_schedule(
        self,
        recurrence: Recurrence | dict,
        last_completed_at: date | str | None = None,
        now: datetime | None = None,
    ) -> date:
        rec = (
            recurrence
            if isinstance(recurrence, Recurrence)
            else Recurrence.from_dict(recurrence)
        )
        try:
            validate_recurrence(rec)
        except ValueError as err:
            raise ValidationError(str(err)) from err
        today = (now or datetime.now().astimezone()).date()
        if rec.type == "after_completion":
            base = (
                _to_date(last_completed_at, "last_completed_at")
                if last_completed_at
                else today
            )
            if base > today:
                raise ValidationError("上次完成日期不能晚于今天")
            return next_after_completion(base, rec.interval_days)
        return first_fixed_occurrence(rec, today)
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_manager_complete.py tests/test_manager_crud.py -q`

Expected: `20 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/manager.py tests/test_manager_complete.py
git commit -m "feat: 实现完成、补录、撤销与排期预览

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 10: 图标推荐

**Files:**
- Create: `custom_components/ha_chore/icon_suggestions.py`
- Test: `tests/test_icon_suggestions.py`

**Interfaces:**
- Consumes: 无
- Produces:
  - `suggest_icon(name: str, rng: random.Random | None = None) -> str`
  - `ICON_KEYWORDS: dict[str, str]`、`DEFAULT_ICONS: tuple[str, ...]`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_icon_suggestions.py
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
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_icon_suggestions.py -q`

Expected: FAIL，`ModuleNotFoundError`。

- [ ] **Step 3: 实现 icon_suggestions.py**

```python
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
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_icon_suggestions.py -q`

Expected: `3 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/icon_suggestions.py tests/test_icon_suggestions.py
git commit -m "feat: 按任务名推荐图标

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 11: 全局设置、配置流与选项流

**Files:**
- Create: `custom_components/ha_chore/settings.py`
- Create: `custom_components/ha_chore/config_flow.py`
- Create: `custom_components/ha_chore/translations/zh-Hans.json`
- Create: `custom_components/ha_chore/translations/en.json`
- Create: `custom_components/ha_chore/strings.json`
- Test: `tests/test_settings.py`
- Test: `tests/test_config_flow.py`

**Interfaces:**
- Consumes: `const` 中的配置常量
- Produces:
  - `Settings(check_hour, check_minute, before_days, overdue_days, history_limit, startup_catch_up)`
  - `parse_time(value) -> tuple[int, int]`
  - `parse_days(value) -> tuple[int, ...]`
  - `parse_settings(options: Mapping) -> Settings`
  - `HaChoreConfigFlow`、`HaChoreOptionsFlow`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_settings.py
import pytest

from custom_components.ha_chore.const import DEFAULT_OPTIONS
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
```

```python
# tests/test_config_flow.py
from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResultType

from custom_components.ha_chore.const import DOMAIN

USER_INPUT = {
    "check_time": "08:30",
    "default_before_days": "7,1",
    "default_overdue_days": "1",
    "history_limit": 100,
    "startup_catch_up": False,
}


async def test_user_flow_creates_entry(hass):
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] == FlowResultType.FORM

    result = await hass.config_entries.flow.async_configure(result["flow_id"], USER_INPUT)
    assert result["type"] == FlowResultType.CREATE_ENTRY
    assert result["title"] == "周期任务"
    assert result["options"]["check_time"] == "08:30"
    assert result["options"]["history_limit"] == 100


async def test_options_flow_updates_options(hass):
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(result["flow_id"], USER_INPUT)
    entry = hass.config_entries.async_entries(DOMAIN)[0]

    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] == FlowResultType.FORM

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {**USER_INPUT, "check_time": "07:15"}
    )
    assert result["type"] == FlowResultType.CREATE_ENTRY
    assert entry.options["check_time"] == "07:15"
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_settings.py tests/test_config_flow.py -q`

Expected: FAIL，`ModuleNotFoundError` 或 `UnknownFlow`。

- [ ] **Step 3: 实现 settings.py 与 config_flow.py**

```python
# custom_components/ha_chore/settings.py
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
```

```python
# custom_components/ha_chore/config_flow.py
"""配置流与选项流。"""
from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.helpers import selector

from .const import (
    CONF_CHECK_TIME,
    CONF_DEFAULT_BEFORE_DAYS,
    CONF_DEFAULT_OVERDUE_DAYS,
    CONF_HISTORY_LIMIT,
    CONF_STARTUP_CATCH_UP,
    DEFAULT_OPTIONS,
    DOMAIN,
)
from .settings import parse_days, parse_time


def _validate_time(value: str) -> str:
    parse_time(value)
    return value


def _validate_days(value: str) -> str:
    return ",".join(str(day) for day in parse_days(value))


def _schema(defaults: dict[str, Any]) -> vol.Schema:
    return vol.Schema(
        {
            vol.Required(CONF_CHECK_TIME, default=defaults[CONF_CHECK_TIME]): vol.All(
                str, _validate_time
            ),
            vol.Required(
                CONF_DEFAULT_BEFORE_DAYS, default=defaults[CONF_DEFAULT_BEFORE_DAYS]
            ): vol.All(str, _validate_days),
            vol.Required(
                CONF_DEFAULT_OVERDUE_DAYS, default=defaults[CONF_DEFAULT_OVERDUE_DAYS]
            ): vol.All(str, _validate_days),
            vol.Required(
                CONF_HISTORY_LIMIT, default=defaults[CONF_HISTORY_LIMIT]
            ): selector.NumberSelector(
                selector.NumberSelectorConfig(
                    min=0,
                    max=5000,
                    mode=selector.NumberSelectorMode.BOX,
                )
            ),
            vol.Required(
                CONF_STARTUP_CATCH_UP, default=defaults[CONF_STARTUP_CATCH_UP]
            ): selector.BooleanSelector(),
        }
    )


def _options_from_input(user_input: dict[str, Any]) -> dict[str, Any]:
    return {
        CONF_CHECK_TIME: user_input[CONF_CHECK_TIME],
        CONF_DEFAULT_BEFORE_DAYS: ",".join(
            str(day) for day in parse_days(user_input[CONF_DEFAULT_BEFORE_DAYS])
        ),
        CONF_DEFAULT_OVERDUE_DAYS: ",".join(
            str(day) for day in parse_days(user_input[CONF_DEFAULT_OVERDUE_DAYS])
        ),
        CONF_HISTORY_LIMIT: int(user_input[CONF_HISTORY_LIMIT]),
        CONF_STARTUP_CATCH_UP: bool(user_input[CONF_STARTUP_CATCH_UP]),
    }


class HaChoreConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        if user_input is None:
            return self.async_show_form(step_id="user", data_schema=_schema(DEFAULT_OPTIONS))
        return self.async_create_entry(
            title="周期任务",
            data={},
            options=_options_from_input(user_input),
        )

    @staticmethod
    def async_get_options_flow(config_entry):
        return HaChoreOptionsFlow()


class HaChoreOptionsFlow(config_entries.OptionsFlow):
    async def async_step_init(self, user_input=None):
        if user_input is None:
            current = {**DEFAULT_OPTIONS, **self.config_entry.options}
            return self.async_show_form(step_id="init", data_schema=_schema(current))
        return self.async_create_entry(title="", data=_options_from_input(user_input))
```

```json
// custom_components/ha_chore/strings.json
{
  "config": {
    "step": {
      "user": {
        "title": "周期任务设置",
        "description": "设置每日检查时刻与默认提醒。",
        "data": {
          "check_time": "每日检查时刻",
          "default_before_days": "默认提前提醒天数（逗号分隔）",
          "default_overdue_days": "默认逾期提醒天数（逗号分隔）",
          "history_limit": "历史保留条数（0 为不限）",
          "startup_catch_up": "启动时补偿逾期事件"
        }
      }
    },
    "abort": {
      "already_configured": "周期任务集成已配置。"
    }
  },
  "options": {
    "step": {
      "init": {
        "title": "周期任务选项",
        "data": {
          "check_time": "每日检查时刻",
          "default_before_days": "默认提前提醒天数（逗号分隔）",
          "default_overdue_days": "默认逾期提醒天数（逗号分隔）",
          "history_limit": "历史保留条数（0 为不限）",
          "startup_catch_up": "启动时补偿逾期事件"
        }
      }
    }
  }
}
```

将同样的结构复制到 `translations/zh-Hans.json`；`translations/en.json` 使用英文文案。

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_settings.py tests/test_config_flow.py -q`

Expected: `6 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/settings.py custom_components/ha_chore/config_flow.py \
  custom_components/ha_chore/strings.json custom_components/ha_chore/translations \
  tests/test_settings.py tests/test_config_flow.py
git commit -m "feat: 添加全局设置与配置流

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 12: 协调器（定时器、事件、写操作）

**Files:**
- Create: `custom_components/ha_chore/coordinator.py`
- Test: `tests/test_coordinator.py`

**Interfaces:**
- Consumes: `ChoreStore`、`ChoreManager`、`Settings`、`evaluate_notifications`
- Produces:
  - `ChoreCoordinator(hass, store, manager, settings, config_entry=None)`
  - `async_setup() -> None`、`async_evaluate(startup=False, today=None) -> None`
  - `async_create/update/delete/complete/undo_complete`（透传 manager 并持久化、刷新、发事件）
  - `async_shutdown() -> None`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_coordinator.py
from datetime import date, datetime, timezone

from freezegun import freeze_time

from custom_components.ha_chore.const import EVENT_COMPLETED, EVENT_DUE, EVENT_OVERDUE
from custom_components.ha_chore.coordinator import ChoreCoordinator
from custom_components.ha_chore.manager import ChoreManager
from custom_components.ha_chore.models import Reminders
from custom_components.ha_chore.settings import Settings
from custom_components.ha_chore.store import ChoreStore

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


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
        task.id, now=datetime(2026, 12, 5, 9, 0, tzinfo=timezone.utc)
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

    await coordinator.async_setup()
    assert events == []
    assert "overdue:1" in task.notified.keys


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
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_coordinator.py -q`

Expected: FAIL，`ModuleNotFoundError`。

- [ ] **Step 3: 实现 coordinator.py**

```python
"""协调器：把领域层接入 HA 的定时器、事件与实体刷新。"""
from __future__ import annotations

import logging
from datetime import date, datetime
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_registry import async_get as async_get_entity_registry
from homeassistant.helpers.event import async_track_time_change
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util

from .const import (
    DOMAIN,
    EVENT_COMPLETED,
    EVENT_DUE,
    EVENT_OVERDUE,
    EVENT_REMINDER,
)
from .manager import ChoreManager
from .models import Task
from .notifications import PendingEvent, evaluate_notifications
from .settings import Settings
from .store import ChoreStore

_LOGGER = logging.getLogger(__name__)


class ChoreCoordinator(DataUpdateCoordinator[dict[str, Task]]):
    def __init__(
        self,
        hass: HomeAssistant,
        store: ChoreStore,
        manager: ChoreManager,
        settings: Settings,
        config_entry=None,
    ) -> None:
        super().__init__(
            hass,
            _LOGGER,
            name=DOMAIN,
            update_interval=None,
            config_entry=config_entry,
        )
        self.store = store
        self.manager = manager
        self.settings = settings
        self._unsub_timers: list[Any] = []

    async def async_setup(self) -> None:
        await self.async_refresh()
        self._register_timers()
        await self.async_evaluate(startup=True)

    async def _async_update_data(self) -> dict[str, Task]:
        return dict(self.manager.tasks)

    def _register_timers(self) -> None:
        self._unsub_timers.append(
            async_track_time_change(
                self.hass, self._handle_midnight, hour=0, minute=0, second=0
            )
        )
        self._unsub_timers.append(
            async_track_time_change(
                self.hass,
                self._handle_check,
                hour=self.settings.check_hour,
                minute=self.settings.check_minute,
                second=0,
            )
        )

    async def _handle_midnight(self, now: datetime) -> None:
        await self.async_refresh()

    async def _handle_check(self, now: datetime) -> None:
        await self.async_evaluate()
        await self.async_refresh()

    async def async_evaluate(self, startup: bool = False, today: date | None = None) -> None:
        current = today or dt_util.now().date()
        changed = False
        for task in list(self.manager.tasks.values()):
            events, notified = evaluate_notifications(
                task,
                current,
                self.manager.defaults,
                suppress_overdue=startup and not self.settings.startup_catch_up,
            )
            if notified != task.notified:
                task.notified = notified
                changed = True
            for event in events:
                self._fire_event(task, event)
        if changed:
            await self.store.async_save(self.manager.tasks)

    def _fire_event(self, task: Task, event: PendingEvent) -> None:
        payload = {
            "task_id": task.id,
            "name": task.name,
            "category": task.category,
            "tags": list(task.tags),
            "due_date": task.due_date.isoformat(),
            "entity_id": self.entity_id_for(task.id),
        }
        if event.kind == "reminder":
            payload["days_before"] = event.days_before
            event_name = EVENT_REMINDER
        elif event.kind == "overdue":
            payload["days_overdue"] = event.days_overdue
            event_name = EVENT_OVERDUE
        else:
            event_name = EVENT_DUE
        self.hass.bus.async_fire(event_name, payload)

    @callback
    def entity_id_for(self, task_id: str) -> str | None:
        registry = async_get_entity_registry(self.hass)
        return registry.async_get_entity_id("sensor", DOMAIN, task_id)

    async def _persist_and_refresh(self) -> None:
        await self.store.async_save(self.manager.tasks)
        await self.async_refresh()
        await self.async_evaluate()

    async def async_create(self, **kwargs: Any) -> Task:
        task = await self.manager.async_create(**kwargs)
        await self._persist_and_refresh()
        return task

    async def async_update(self, task_id: str, **kwargs: Any) -> Task:
        task = await self.manager.async_update(task_id, **kwargs)
        await self._persist_and_refresh()
        return task

    async def async_delete(self, task_id: str) -> Task:
        task = await self.manager.async_delete(task_id)
        await self.store.async_save(self.manager.tasks)
        await self.async_refresh()
        return task

    async def async_complete(
        self,
        task_id: str,
        completed_at: date | str | None = None,
        now: datetime | None = None,
    ) -> Task:
        task = await self.manager.async_complete(task_id, completed_at, now)
        record = task.history[-1]
        await self._persist_and_refresh()
        self.hass.bus.async_fire(
            EVENT_COMPLETED,
            {
                "task_id": task.id,
                "name": task.name,
                "category": task.category,
                "tags": list(task.tags),
                "due_date": record.due_date_at_completion.isoformat(),
                "entity_id": self.entity_id_for(task.id),
                "completed_at": record.completed_at.isoformat(),
                "deviation_days": record.deviation_days,
                "retroactive": record.retroactive,
            },
        )
        return task

    async def async_undo_complete(
        self, task_id: str, now: datetime | None = None
    ) -> Task:
        task = await self.manager.async_undo_complete(task_id, now)
        await self._persist_and_refresh()
        return task

    async def async_shutdown(self) -> None:
        for unsubscribe in self._unsub_timers:
            unsubscribe()
        self._unsub_timers.clear()
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_coordinator.py -q`

Expected: `4 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/coordinator.py tests/test_coordinator.py
git commit -m "feat: 添加协调器与定时事件判定

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 13: 实体（每任务 sensor 与汇总 sensor）

**Files:**
- Create: `custom_components/ha_chore/sensor.py`
- Test: `tests/test_sensor.py`

**Interfaces:**
- Consumes: `ChoreCoordinator`、`ChoreManager`、`days_until_due`
- Produces:
  - `async_setup_entry(hass, entry, async_add_entities)`
  - `ChoreTaskSensor`、`ChoreOverdueCountSensor`、`ChoreNextDueSensor`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_sensor.py
from datetime import date, datetime, time, timezone

from freezegun import freeze_time
from homeassistant.util import dt as dt_util

from custom_components.ha_chore.coordinator import ChoreCoordinator
from custom_components.ha_chore.manager import ChoreManager
from custom_components.ha_chore.models import Reminders
from custom_components.ha_chore.sensor import (
    ChoreNextDueSensor,
    ChoreOverdueCountSensor,
    ChoreTaskSensor,
)
from custom_components.ha_chore.settings import Settings
from custom_components.ha_chore.store import ChoreStore

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


async def make_coordinator(hass):
    manager = ChoreManager({}, Reminders(before_days=(7, 1), overdue_days=(1,)))
    settings = Settings(9, 0, (1, 7), (1,), 0, True)
    return ChoreCoordinator(hass, ChoreStore(hass), manager, settings)


async def test_task_sensor_state_and_attributes(hass):
    coordinator = await make_coordinator(hass)
    task = await coordinator.manager.async_create(
        name="拖地",
        icon="mdi:broom",
        category="家务",
        tags=["周末"],
        recurrence={"type": "after_completion", "interval_days": 7},
        due_date="2026-12-08",
        now=NOW,
    )
    sensor = ChoreTaskSensor(coordinator, "entry", task.id)
    with freeze_time("2026-12-01 09:00:00+00:00"):
        assert sensor.native_value == 7
        attributes = sensor.extra_state_attributes
    assert attributes["task_id"] == task.id
    assert attributes["due_date"] == "2026-12-08"
    assert attributes["status"] == "ok"
    assert attributes["category"] == "家务"
    assert attributes["tags"] == ["周末"]


async def test_task_sensor_overdue_status(hass):
    coordinator = await make_coordinator(hass)
    task = await coordinator.manager.async_create(
        name="还信用卡",
        icon="mdi:credit-card",
        recurrence={"type": "fixed", "preset": "monthly", "day_of_month": 1},
        due_date="2026-11-01",
        now=NOW,
    )
    sensor = ChoreTaskSensor(coordinator, "entry", task.id)
    with freeze_time("2026-12-01 09:00:00+00:00"):
        assert sensor.native_value == -30
        assert sensor.extra_state_attributes["status"] == "overdue"


async def test_aggregate_sensors(hass):
    coordinator = await make_coordinator(hass)
    await coordinator.manager.async_create(
        name="还信用卡",
        icon="mdi:credit-card",
        recurrence={"type": "fixed", "preset": "monthly", "day_of_month": 1},
        due_date="2026-11-01",
        now=NOW,
    )
    await coordinator.manager.async_create(
        name="拖地",
        icon="mdi:broom",
        recurrence={"type": "after_completion", "interval_days": 7},
        due_date="2026-12-08",
        now=NOW,
    )
    with freeze_time("2026-12-01 09:00:00+00:00"):
        overdue = ChoreOverdueCountSensor(coordinator, "entry")
        next_due = ChoreNextDueSensor(coordinator, "entry")
        assert overdue.native_value == 1
        assert overdue.extra_state_attributes["tasks"][0]["name"] == "还信用卡"
        assert next_due.native_value == dt_util.start_of_local_day(
            datetime.combine(date(2026, 11, 1), time.min)
        )
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_sensor.py -q`

Expected: FAIL，`ModuleNotFoundError`。

- [ ] **Step 3: 实现 sensor.py**

```python
"""每任务 sensor 与汇总 sensor。"""
from __future__ import annotations

from datetime import datetime, time
from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .coordinator import ChoreCoordinator
from .models import Task
from .schedule import days_until_due


def _device_info(entry_id: str) -> DeviceInfo:
    return DeviceInfo(
        identifiers={(DOMAIN, entry_id)},
        name="周期任务",
        manufacturer="ha_chore",
        model="周期任务",
    )


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    coordinator: ChoreCoordinator = hass.data[DOMAIN]
    manager = coordinator.manager
    known: dict[str, ChoreTaskSensor] = {}

    @callback
    def sync_entities() -> None:
        current = set(manager.tasks)
        for task_id in list(known):
            if task_id not in current:
                hass.async_create_task(known.pop(task_id).async_remove())
        new_entities = [
            ChoreTaskSensor(coordinator, entry.entry_id, task_id)
            for task_id in current
            if task_id not in known
        ]
        if new_entities:
            async_add_entities(new_entities)
            for entity in new_entities:
                known[entity.task_id] = entity

    sync_entities()
    entry.async_on_unload(manager.add_listener(sync_entities))
    async_add_entities(
        [
            ChoreOverdueCountSensor(coordinator, entry.entry_id),
            ChoreNextDueSensor(coordinator, entry.entry_id),
        ]
    )


class _ChoreBaseSensor(CoordinatorEntity[ChoreCoordinator], SensorEntity):
    _attr_should_poll = False

    def __init__(self, coordinator: ChoreCoordinator, entry_id: str) -> None:
        super().__init__(coordinator)
        self._entry_id = entry_id
        self._attr_device_info = _device_info(entry_id)


class ChoreTaskSensor(_ChoreBaseSensor):
    def __init__(
        self, coordinator: ChoreCoordinator, entry_id: str, task_id: str
    ) -> None:
        super().__init__(coordinator, entry_id)
        self.task_id = task_id
        self._attr_translation_key = "task"
        self._attr_native_unit_of_measurement = "天"

    @property
    def _task(self) -> Task | None:
        return self.coordinator.manager.tasks.get(self.task_id)

    @property
    def available(self) -> bool:
        return super().available and self._task is not None

    @property
    def unique_id(self) -> str:
        return self.task_id

    @property
    def name(self) -> str | None:
        task = self._task
        return task.name if task else None

    @property
    def icon(self) -> str | None:
        task = self._task
        return task.icon if task else None

    @property
    def native_value(self) -> int | None:
        task = self._task
        if task is None:
            return None
        return days_until_due(task.due_date, dt_util.now().date())

    @property
    def extra_state_attributes(self) -> dict:
        task = self._task
        if task is None:
            return {}
        remaining = days_until_due(task.due_date, dt_util.now().date())
        if remaining < 0:
            status = "overdue"
        elif remaining == 0:
            status = "due_today"
        else:
            status = "ok"
        return {
            "task_id": task.id,
            "due_date": task.due_date.isoformat(),
            "status": status,
            "recurrence_summary": task.recurrence.summary,
            "category": task.category,
            "tags": list(task.tags),
            "last_completed_at": (
                task.last_completed_at.isoformat() if task.last_completed_at else None
            ),
        }


class ChoreOverdueCountSensor(_ChoreBaseSensor):
    _attr_translation_key = "overdue_count"
    _attr_name = "逾期任务数"
    _attr_unique_id = "chore_overdue_count"

    @property
    def native_value(self) -> int:
        today = dt_util.now().date()
        return sum(
            1
            for task in self.coordinator.manager.tasks.values()
            if days_until_due(task.due_date, today) < 0
        )

    @property
    def extra_state_attributes(self) -> dict:
        today = dt_util.now().date()
        overdue = []
        for task in self.coordinator.manager.tasks.values():
            remaining = days_until_due(task.due_date, today)
            if remaining < 0:
                overdue.append(
                    {"id": task.id, "name": task.name, "days_overdue": -remaining}
                )
        return {"tasks": overdue}


class ChoreNextDueSensor(_ChoreBaseSensor):
    _attr_translation_key = "next_due"
    _attr_name = "最近到期"
    _attr_unique_id = "chore_next_due"
    _attr_device_class = SensorDeviceClass.TIMESTAMP

    @property
    def native_value(self):
        tasks = list(self.coordinator.manager.tasks.values())
        if not tasks:
            return None
        due = min(task.due_date for task in tasks)
        return dt_util.start_of_local_day(datetime.combine(due, time.min))

    @property
    def extra_state_attributes(self) -> dict:
        tasks = list(self.coordinator.manager.tasks.values())
        if not tasks:
            return {}
        task = min(tasks, key=lambda item: item.due_date)
        return {
            "task_id": task.id,
            "name": task.name,
            "days_until_due": days_until_due(task.due_date, dt_util.now().date()),
        }
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_sensor.py -q`

Expected: `3 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/sensor.py tests/test_sensor.py
git commit -m "feat: 添加每任务与汇总传感器

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 14: 服务

**Files:**
- Create: `custom_components/ha_chore/services.py`
- Create: `custom_components/ha_chore/services.yaml`
- Test: `tests/test_services.py`

**Interfaces:**
- Consumes: `hass.data[DOMAIN]` 中的 `ChoreCoordinator`、`suggest_icon`
- Produces:
  - `async_register(hass) -> None`
  - `async_unregister(hass) -> None`
  - 服务：`ha_chore.create/update/delete/complete/undo_complete`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_services.py
from datetime import date, datetime, timezone

import pytest
from homeassistant.exceptions import ServiceValidationError

from custom_components.ha_chore.const import DOMAIN
from custom_components.ha_chore.coordinator import ChoreCoordinator
from custom_components.ha_chore.manager import ChoreManager
from custom_components.ha_chore.models import Reminders
from custom_components.ha_chore.services import async_register
from custom_components.ha_chore.settings import Settings
from custom_components.ha_chore.store import ChoreStore

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


async def make_coordinator(hass):
    manager = ChoreManager({}, Reminders(before_days=(7, 1), overdue_days=(1,)))
    settings = Settings(9, 0, (1, 7), (1,), 0, True)
    coordinator = ChoreCoordinator(hass, ChoreStore(hass), manager, settings)
    hass.data[DOMAIN] = coordinator
    async_register(hass)
    return coordinator


async def test_create_and_complete(hass):
    await make_coordinator(hass)
    result = await hass.services.async_call(
        DOMAIN,
        "create",
        {
            "name": "拖地",
            "recurrence": {"type": "after_completion", "interval_days": 7},
            "last_completed_at": "2026-11-24",
        },
        blocking=True,
        return_response=True,
    )
    task = result["task"]
    assert task["icon"].startswith("mdi:")
    assert task["due_date"] == "2026-12-01"

    result = await hass.services.async_call(
        DOMAIN,
        "complete",
        {"task_id": task["id"], "completed_at": "2026-12-01"},
        blocking=True,
        return_response=True,
    )
    assert result["task"]["due_date"] == "2026-12-08"


async def test_delete_and_undo(hass):
    await make_coordinator(hass)
    created = await hass.services.async_call(
        DOMAIN,
        "create",
        {"name": "拖地", "recurrence": {"type": "after_completion", "interval_days": 7}},
        blocking=True,
        return_response=True,
    )
    task_id = created["task"]["id"]

    completed = await hass.services.async_call(
        DOMAIN,
        "complete",
        {"task_id": task_id},
        blocking=True,
        return_response=True,
    )
    assert completed["task"]["history"]
    undone = await hass.services.async_call(
        DOMAIN,
        "undo_complete",
        {"task_id": task_id},
        blocking=True,
        return_response=True,
    )
    assert undone["task"]["history"] == []

    deleted = await hass.services.async_call(
        DOMAIN, "delete", {"task_id": task_id}, blocking=True, return_response=True
    )
    assert deleted == {"deleted": task_id}


async def test_invalid_recurrence_rejected(hass):
    await make_coordinator(hass)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN,
            "create",
            {"name": "拖地", "recurrence": {"type": "unknown"}},
            blocking=True,
            return_response=True,
        )


async def test_missing_task_raises(hass):
    await make_coordinator(hass)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "delete", {"task_id": "missing"}, blocking=True, return_response=True
        )
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_services.py -q`

Expected: FAIL，`ModuleNotFoundError`。

- [ ] **Step 3: 实现 services.py 与 services.yaml**

```python
"""HA 服务入口。"""
from __future__ import annotations

from datetime import date

import voluptuous as vol
from homeassistant.core import HomeAssistant, SupportsResponse, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv

from .const import (
    DOMAIN,
    SERVICE_COMPLETE,
    SERVICE_CREATE,
    SERVICE_DELETE,
    SERVICE_UNDO_COMPLETE,
    SERVICE_UPDATE,
)
from .icon_suggestions import suggest_icon
from .manager import TaskNotFoundError, ValidationError
from .models import ModelError

ATTR_TASK_ID = "task_id"
ATTR_NAME = "name"
ATTR_ICON = "icon"
ATTR_CATEGORY = "category"
ATTR_TAGS = "tags"
ATTR_RECURRENCE = "recurrence"
ATTR_LAST_COMPLETED = "last_completed_at"
ATTR_DUE_DATE = "due_date"
ATTR_REMINDERS = "reminders"
ATTR_COMPLETED_AT = "completed_at"


def _parse_date(value: str) -> date:
    try:
        return date.fromisoformat(value)
    except ValueError as err:
        raise vol.Invalid("日期格式应为 YYYY-MM-DD") from err


DATE = vol.All(str, _parse_date)

CREATE_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_NAME): cv.string,
        vol.Optional(ATTR_ICON): cv.string,
        vol.Optional(ATTR_CATEGORY): cv.string,
        vol.Optional(ATTR_TAGS, default=list): vol.All(cv.ensure_list, [cv.string]),
        vol.Required(ATTR_RECURRENCE): dict,
        vol.Optional(ATTR_LAST_COMPLETED): DATE,
        vol.Optional(ATTR_DUE_DATE): DATE,
        vol.Optional(ATTR_REMINDERS): dict,
    }
)

UPDATE_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_TASK_ID): cv.string,
        vol.Optional(ATTR_NAME): cv.string,
        vol.Optional(ATTR_ICON): cv.string,
        vol.Optional(ATTR_CATEGORY): vol.Any(None, cv.string),
        vol.Optional(ATTR_TAGS): vol.All(cv.ensure_list, [cv.string]),
        vol.Optional(ATTR_RECURRENCE): dict,
        vol.Optional(ATTR_DUE_DATE): DATE,
        vol.Optional(ATTR_REMINDERS): vol.Any(None, dict),
    }
)

TASK_ID_SCHEMA = vol.Schema({vol.Required(ATTR_TASK_ID): cv.string})
COMPLETE_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_TASK_ID): cv.string,
        vol.Optional(ATTR_COMPLETED_AT): DATE,
    }
)


def _coordinator(hass: HomeAssistant):
    coordinator = hass.data.get(DOMAIN)
    if coordinator is None:
        raise ServiceValidationError("周期任务集成未初始化")
    return coordinator


def _translate_error(err: Exception) -> ServiceValidationError:
    if isinstance(err, TaskNotFoundError):
        return ServiceValidationError("任务不存在")
    return ServiceValidationError(str(err))


@callback
def async_register(hass: HomeAssistant) -> None:
    if hass.services.has_service(DOMAIN, SERVICE_CREATE):
        return

    async def handle_create(call) -> dict:
        try:
            task = await _coordinator(hass).async_create(
                name=call.data[ATTR_NAME],
                icon=call.data.get(ATTR_ICON) or suggest_icon(call.data[ATTR_NAME]),
                category=call.data.get(ATTR_CATEGORY),
                tags=call.data.get(ATTR_TAGS),
                recurrence=call.data[ATTR_RECURRENCE],
                last_completed_at=call.data.get(ATTR_LAST_COMPLETED),
                due_date=call.data.get(ATTR_DUE_DATE),
                reminders=call.data.get(ATTR_REMINDERS),
            )
        except (ModelError, ValidationError, TaskNotFoundError) as err:
            raise _translate_error(err) from err
        return {"task": task.to_dict()}

    async def handle_update(call) -> dict:
        kwargs = {}
        for key in (
            ATTR_NAME,
            ATTR_ICON,
            ATTR_CATEGORY,
            ATTR_TAGS,
            ATTR_RECURRENCE,
            ATTR_DUE_DATE,
            ATTR_REMINDERS,
        ):
            if key in call.data:
                kwargs[key] = call.data[key]
        try:
            task = await _coordinator(hass).async_update(call.data[ATTR_TASK_ID], **kwargs)
        except (ModelError, ValidationError, TaskNotFoundError) as err:
            raise _translate_error(err) from err
        return {"task": task.to_dict()}

    async def handle_delete(call) -> dict:
        try:
            await _coordinator(hass).async_delete(call.data[ATTR_TASK_ID])
        except TaskNotFoundError as err:
            raise _translate_error(err) from err
        return {"deleted": call.data[ATTR_TASK_ID]}

    async def handle_complete(call) -> dict:
        try:
            task = await _coordinator(hass).async_complete(
                call.data[ATTR_TASK_ID], call.data.get(ATTR_COMPLETED_AT)
            )
        except (ValidationError, TaskNotFoundError) as err:
            raise _translate_error(err) from err
        return {"task": task.to_dict()}

    async def handle_undo_complete(call) -> dict:
        try:
            task = await _coordinator(hass).async_undo_complete(call.data[ATTR_TASK_ID])
        except (ValidationError, TaskNotFoundError) as err:
            raise _translate_error(err) from err
        return {"task": task.to_dict()}

    hass.services.async_register(
        DOMAIN, SERVICE_CREATE, handle_create, schema=CREATE_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN, SERVICE_UPDATE, handle_update, schema=UPDATE_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN, SERVICE_DELETE, handle_delete, schema=TASK_ID_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN, SERVICE_COMPLETE, handle_complete, schema=COMPLETE_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN, SERVICE_UNDO_COMPLETE, handle_undo_complete, schema=TASK_ID_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )


@callback
def async_unregister(hass: HomeAssistant) -> None:
    for service in (
        SERVICE_CREATE,
        SERVICE_UPDATE,
        SERVICE_DELETE,
        SERVICE_COMPLETE,
        SERVICE_UNDO_COMPLETE,
    ):
        if hass.services.has_service(DOMAIN, service):
            hass.services.async_remove(DOMAIN, service)
```

```yaml
# custom_components/ha_chore/services.yaml
create:
  name: 创建任务
  description: 创建一个周期任务。
  fields:
    name:
      name: 任务名称
      required: true
      selector:
        text:
    icon:
      name: 图标
      selector:
        icon:
    category:
      name: 分类
      selector:
        text:
    tags:
      name: 标签
      selector:
        text:
          multiple: true
    recurrence:
      name: 周期配置
      required: true
      selector:
        object:
    last_completed_at:
      name: 上次完成日期
      selector:
        date:
    due_date:
      name: 下次到期日
      selector:
        date:
    reminders:
      name: 提醒配置
      selector:
        object:
update:
  name: 更新任务
  description: 修改任务字段。
  fields:
    task_id:
      name: 任务 ID
      required: true
      selector:
        text:
    name:
      name: 任务名称
      selector:
        text:
    icon:
      name: 图标
      selector:
        icon:
    category:
      name: 分类
      selector:
        text:
    tags:
      name: 标签
      selector:
        text:
          multiple: true
    recurrence:
      name: 周期配置
      selector:
        object:
    due_date:
      name: 下次到期日
      selector:
        date:
    reminders:
      name: 提醒配置
      selector:
        object:
delete:
  name: 删除任务
  description: 删除任务及其历史。
  fields:
    task_id:
      name: 任务 ID
      required: true
      selector:
        text:
complete:
  name: 完成任务
  description: 完成一次任务，可选补录日期。
  fields:
    task_id:
      name: 任务 ID
      required: true
      selector:
        text:
    completed_at:
      name: 完成日期
      selector:
        date:
undo_complete:
  name: 撤销完成
  description: 撤销最近一次完成。
  fields:
    task_id:
      name: 任务 ID
      required: true
      selector:
        text:
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_services.py -q`

Expected: `4 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/services.py custom_components/ha_chore/services.yaml \
  tests/test_services.py
git commit -m "feat: 注册任务服务

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 15: 序列化视图与 WebSocket API

**Files:**
- Create: `custom_components/ha_chore/views.py`
- Create: `custom_components/ha_chore/websocket_api.py`
- Test: `tests/test_views.py`
- Test: `tests/test_websocket_api.py`

**Interfaces:**
- Consumes: `ChoreCoordinator`、`compute_stats`、`suggest_icon`
- Produces:
  - `task_summary(task, today) -> dict`
  - `snapshot(manager, today) -> dict`
  - `task_detail(task, offset, limit) -> dict`
  - `async_register(hass) -> None`
  - WS 命令：`ha_chore/subscribe`、`create`、`update`、`delete`、`complete`、`undo_complete`、`suggest_icon`、`preview_complete`、`preview_schedule`、`get`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_views.py
from datetime import date, datetime, timezone

from custom_components.ha_chore.models import CompletionRecord, Notified, Recurrence, Task
from custom_components.ha_chore.views import snapshot, task_detail, task_summary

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
        history=[
            CompletionRecord(
                id="r1",
                completed_at=date(2026, 12, 1),
                logged_at=NOW,
                due_date_at_completion=date(2026, 12, 8),
                deviation_days=-7,
                retroactive=False,
                prev_due_date=date(2026, 12, 8),
                prev_last_completed_at=None,
            )
        ],
    )


def test_task_summary():
    summary = task_summary(make_task(), date(2026, 12, 1))
    assert summary["task_id"] == "t1"
    assert summary["days_until_due"] == 7
    assert summary["status"] == "ok"
    assert summary["recurrence"] == {"type": "after_completion", "interval_days": 7}


def test_task_detail_includes_stats_and_history():
    detail = task_detail(make_task(), 0, 20)
    assert detail["stats"]["total"] == 1
    assert detail["stats"]["current_streak"] == 1
    assert detail["history_total"] == 1
    assert detail["history"][0]["deviation_days"] == -7


def test_snapshot():
    class Manager:
        tasks = {"t1": make_task()}

    data = snapshot(Manager(), date(2026, 12, 1))
    assert data["server_date"] == "2026-12-01"
    assert data["tasks"][0]["name"] == "拖地"
```

```python
# tests/test_websocket_api.py
from datetime import datetime, timezone

from freezegun import freeze_time

from custom_components.ha_chore.const import DOMAIN
from custom_components.ha_chore.coordinator import ChoreCoordinator
from custom_components.ha_chore.manager import ChoreManager
from custom_components.ha_chore.models import Reminders
from custom_components.ha_chore.settings import Settings
from custom_components.ha_chore.store import ChoreStore
from custom_components.ha_chore.websocket_api import async_register

NOW = datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc)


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
        now=datetime(2026, 12, 1, 9, 0, tzinfo=timezone.utc),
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
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_views.py tests/test_websocket_api.py -q`

Expected: FAIL，`ModuleNotFoundError`。

- [ ] **Step 3: 实现 views.py 与 websocket_api.py**

```python
# custom_components/ha_chore/views.py
"""卡片与 WebSocket 使用的序列化视图。"""
from __future__ import annotations

from datetime import date

from .manager import ChoreManager
from .models import CompletionRecord, Task
from .schedule import days_until_due
from .stats import Stats, compute_stats


def _status(remaining: int) -> str:
    if remaining < 0:
        return "overdue"
    if remaining == 0:
        return "due_today"
    return "ok"


def task_summary(task: Task, today: date) -> dict:
    remaining = days_until_due(task.due_date, today)
    return {
        "task_id": task.id,
        "name": task.name,
        "icon": task.icon,
        "category": task.category,
        "tags": list(task.tags),
        "due_date": task.due_date.isoformat(),
        "days_until_due": remaining,
        "status": _status(remaining),
        "recurrence": task.recurrence.to_dict(),
        "recurrence_summary": task.recurrence.summary,
        "last_completed_at": (
            task.last_completed_at.isoformat() if task.last_completed_at else None
        ),
        "reminders": (
            task.reminders.to_dict()
            if task.reminders is not None
            else {"before_days": None, "overdue_days": None}
        ),
    }


def stats_dict(stats: Stats) -> dict:
    return {
        "total": stats.total,
        "on_time_rate": stats.on_time_rate,
        "avg_deviation": stats.avg_deviation,
        "current_streak": stats.current_streak,
        "max_overdue": stats.max_overdue,
        "avg_interval": stats.avg_interval,
        "last_completed_at": (
            stats.last_completed_at.isoformat() if stats.last_completed_at else None
        ),
    }


def history_dict(record: CompletionRecord) -> dict:
    return {
        "id": record.id,
        "completed_at": record.completed_at.isoformat(),
        "logged_at": record.logged_at.isoformat(),
        "due_date_at_completion": record.due_date_at_completion.isoformat(),
        "deviation_days": record.deviation_days,
        "retroactive": record.retroactive,
    }


def snapshot(manager: ChoreManager, today: date) -> dict:
    return {
        "tasks": [task_summary(task, today) for task in manager.tasks.values()],
        "server_date": today.isoformat(),
    }


def task_detail(task: Task, offset: int, limit: int) -> dict:
    history = task.history[::-1]
    page = history[offset : offset + limit]
    return {
        "task": task_summary(task, date.today()),
        "stats": stats_dict(compute_stats(task.history)),
        "history": [history_dict(record) for record in page],
        "history_total": len(history),
    }
```

```python
# custom_components/ha_chore/websocket_api.py
"""卡片使用的 WebSocket 命令。"""
from __future__ import annotations

from datetime import date

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .icon_suggestions import suggest_icon
from .manager import TaskNotFoundError, ValidationError
from .models import ModelError
from .views import snapshot, task_detail, task_summary

WS_REGISTERED = "ha_chore_ws_registered"


def _coordinator(hass: HomeAssistant):
    return hass.data.get(DOMAIN)


def _send_error(connection, msg_id: int, code: str, message: str) -> None:
    connection.send_error(msg_id, code, message)


@callback
def async_register(hass: HomeAssistant) -> None:
    if hass.data.get(WS_REGISTERED):
        return
    hass.data[WS_REGISTERED] = True

    @websocket_api.websocket_command({vol.Required("type"): "ha_chore/subscribe"})
    @websocket_api.async_response
    async def ws_subscribe(connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return

        @callback
        def push() -> None:
            connection.send_message(
                websocket_api.event_message(
                    msg["id"],
                    snapshot(coordinator.manager, dt_util.now().date()),
                )
            )

        push()
        connection.subscriptions[msg["id"]] = coordinator.async_add_listener(push)

    @websocket_api.websocket_command(
        {
            vol.Required("type"): "ha_chore/create",
            vol.Required("name"): str,
            vol.Optional("icon"): str,
            vol.Optional("category"): vol.Any(None, str),
            vol.Optional("tags"): [str],
            vol.Required("recurrence"): dict,
            vol.Optional("last_completed_at"): str,
            vol.Optional("due_date"): str,
            vol.Optional("reminders"): vol.Any(None, dict),
        }
    )
    @websocket_api.async_response
    async def ws_create(connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            task = await coordinator.async_create(
                name=msg["name"],
                icon=msg.get("icon") or suggest_icon(msg["name"]),
                category=msg.get("category"),
                tags=msg.get("tags"),
                recurrence=msg["recurrence"],
                last_completed_at=msg.get("last_completed_at"),
                due_date=msg.get("due_date"),
                reminders=msg.get("reminders"),
            )
        except (ModelError, ValidationError) as err:
            _send_error(connection, msg["id"], "invalid_format", str(err))
            return
        connection.send_result(
            msg["id"], {"task": task_summary(task, dt_util.now().date())}
        )

    @websocket_api.websocket_command(
        {
            vol.Required("type"): "ha_chore/update",
            vol.Required("task_id"): str,
            vol.Optional("name"): str,
            vol.Optional("icon"): str,
            vol.Optional("category"): vol.Any(None, str),
            vol.Optional("tags"): [str],
            vol.Optional("recurrence"): dict,
            vol.Optional("due_date"): str,
            vol.Optional("reminders"): vol.Any(None, dict),
        }
    )
    @websocket_api.async_response
    async def ws_update(connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        kwargs = {
            key: msg[key]
            for key in (
                "name", "icon", "category", "tags", "recurrence", "due_date", "reminders"
            )
            if key in msg
        }
        try:
            task = await coordinator.async_update(msg["task_id"], **kwargs)
        except TaskNotFoundError:
            _send_error(connection, msg["id"], "not_found", "任务不存在")
            return
        except (ModelError, ValidationError) as err:
            _send_error(connection, msg["id"], "invalid_format", str(err))
            return
        connection.send_result(
            msg["id"], {"task": task_summary(task, dt_util.now().date())}
        )

    @websocket_api.websocket_command(
        {vol.Required("type"): "ha_chore/delete", vol.Required("task_id"): str}
    )
    @websocket_api.async_response
    async def ws_delete(connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            await coordinator.async_delete(msg["task_id"])
        except TaskNotFoundError:
            _send_error(connection, msg["id"], "not_found", "任务不存在")
            return
        connection.send_result(msg["id"], {"deleted": msg["task_id"]})

    @websocket_api.websocket_command(
        {
            vol.Required("type"): "ha_chore/complete",
            vol.Required("task_id"): str,
            vol.Optional("completed_at"): str,
        }
    )
    @websocket_api.async_response
    async def ws_complete(connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            task = await coordinator.async_complete(
                msg["task_id"], msg.get("completed_at")
            )
        except TaskNotFoundError:
            _send_error(connection, msg["id"], "not_found", "任务不存在")
            return
        except ValidationError as err:
            _send_error(connection, msg["id"], "invalid_format", str(err))
            return
        connection.send_result(
            msg["id"], {"task": task_summary(task, dt_util.now().date())}
        )

    @websocket_api.websocket_command(
        {vol.Required("type"): "ha_chore/undo_complete", vol.Required("task_id"): str}
    )
    @websocket_api.async_response
    async def ws_undo(connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            task = await coordinator.async_undo_complete(msg["task_id"])
        except TaskNotFoundError:
            _send_error(connection, msg["id"], "not_found", "任务不存在")
            return
        except ValidationError as err:
            _send_error(connection, msg["id"], "invalid_format", str(err))
            return
        connection.send_result(
            msg["id"], {"task": task_summary(task, dt_util.now().date())}
        )

    @websocket_api.websocket_command(
        {vol.Required("type"): "ha_chore/suggest_icon", vol.Required("name"): str}
    )
    @websocket_api.async_response
    async def ws_suggest_icon(connection, msg):
        connection.send_result(msg["id"], {"icon": suggest_icon(msg["name"])})

    @websocket_api.websocket_command(
        {
            vol.Required("type"): "ha_chore/preview_complete",
            vol.Required("task_id"): str,
            vol.Optional("completed_at"): str,
        }
    )
    @websocket_api.async_response
    async def ws_preview_complete(connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            next_due = coordinator.manager.preview_complete(
                msg["task_id"], msg.get("completed_at")
            )
        except TaskNotFoundError:
            _send_error(connection, msg["id"], "not_found", "任务不存在")
            return
        except ValidationError as err:
            _send_error(connection, msg["id"], "invalid_format", str(err))
            return
        connection.send_result(msg["id"], {"next_due": next_due.isoformat()})

    @websocket_api.websocket_command(
        {
            vol.Required("type"): "ha_chore/preview_schedule",
            vol.Required("recurrence"): dict,
            vol.Optional("last_completed_at"): str,
        }
    )
    @websocket_api.async_response
    async def ws_preview_schedule(connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            next_due = coordinator.manager.preview_schedule(
                msg["recurrence"], msg.get("last_completed_at")
            )
        except (ModelError, ValidationError) as err:
            _send_error(connection, msg["id"], "invalid_format", str(err))
            return
        connection.send_result(msg["id"], {"next_due": next_due.isoformat()})

    @websocket_api.websocket_command(
        {
            vol.Required("type"): "ha_chore/get",
            vol.Required("task_id"): str,
            vol.Optional("history_offset", default=0): int,
            vol.Optional("history_limit", default=20): int,
        }
    )
    @websocket_api.async_response
    async def ws_get(connection, msg):
        coordinator = _coordinator(hass)
        if coordinator is None:
            _send_error(connection, msg["id"], "not_loaded", "周期任务集成未初始化")
            return
        try:
            task = coordinator.manager.get(msg["task_id"])
        except TaskNotFoundError:
            _send_error(connection, msg["id"], "not_found", "任务不存在")
            return
        detail = task_detail(task, msg["history_offset"], msg["history_limit"])
        detail["task"] = task_summary(task, dt_util.now().date())
        connection.send_result(msg["id"], detail)

    for command in (
        ws_subscribe,
        ws_create,
        ws_update,
        ws_delete,
        ws_complete,
        ws_undo,
        ws_suggest_icon,
        ws_preview_complete,
        ws_preview_schedule,
        ws_get,
    ):
        websocket_api.async_register_command(hass, command)
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_views.py tests/test_websocket_api.py -q`

Expected: `9 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/views.py custom_components/ha_chore/websocket_api.py \
  tests/test_views.py tests/test_websocket_api.py
git commit -m "feat: 添加 WebSocket API

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 16: 集成入口与卡片资源注册

**Files:**
- Modify: `custom_components/ha_chore/__init__.py`
- Create: `custom_components/ha_chore/frontend.py`
- Test: `tests/test_init.py`
- Test: `tests/test_frontend.py`

**Interfaces:**
- Consumes: `Settings`、`ChoreStore`、`ChoreManager`、`ChoreCoordinator`、`services`、`websocket_api`、`frontend`
- Produces:
  - `async_setup(hass, config) -> bool`
  - `async_setup_entry(hass, entry) -> bool`
  - `async_unload_entry(hass, entry) -> bool`
  - `frontend.async_register(hass) -> None`

- [ ] **Step 1: 写失败测试**

```python
# tests/test_init.py
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ha_chore.const import DEFAULT_OPTIONS, DOMAIN


async def test_setup_and_unload(hass):
    await async_setup_component(hass, "http", {})
    await async_setup_component(hass, "frontend", {})
    assert await async_setup_component(hass, DOMAIN, {})

    entry = MockConfigEntry(domain=DOMAIN, data={}, options=DEFAULT_OPTIONS)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    coordinator = hass.data[DOMAIN]
    assert coordinator is not None
    assert hass.services.has_service(DOMAIN, "create")

    registry = er.async_get(hass)
    entity_id = registry.async_get_entity_id("sensor", DOMAIN, "chore_overdue_count")
    assert entity_id is not None
    assert hass.states.get(entity_id) is not None

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert DOMAIN not in hass.data
```

```python
# tests/test_frontend.py
from pathlib import Path
from unittest.mock import patch

from custom_components.ha_chore.const import FRONTEND_URL, VERSION
from custom_components.ha_chore.frontend import async_register

ROOT = Path(__file__).parents[1]


async def test_frontend_registers_once(hass):
    await async_setup_component(hass, "http", {})
    with patch("custom_components.ha_chore.frontend.add_extra_js_url") as add_js:
        async_register(hass)
        async_register(hass)
    assert hass.data["ha_chore_frontend_registered"] is True
    add_js.assert_called_once_with(hass, f"{FRONTEND_URL}?v={VERSION}")


def test_frontend_asset_path_constant():
    assert FRONTEND_URL.startswith("/")
    assert VERSION == "0.1.0"
    assert (ROOT / "custom_components" / "ha_chore" / "www").is_dir()
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_init.py tests/test_frontend.py -q`

Expected: FAIL，`async_setup` 未实现或前端模块缺失。

- [ ] **Step 3: 实现 __init__.py 与 frontend.py**

```python
# custom_components/ha_chore/__init__.py
"""周期任务集成入口。"""
from __future__ import annotations

import logging

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from . import frontend, services, websocket_api
from .const import DOMAIN
from .coordinator import ChoreCoordinator
from .manager import ChoreManager
from .models import Reminders
from .settings import parse_settings
from .store import ChoreStore

_LOGGER = logging.getLogger(__name__)


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    services.async_register(hass)
    websocket_api.async_register(hass)
    frontend.async_register(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    settings = parse_settings(entry.options)
    store = ChoreStore(hass)
    tasks = await store.async_load()
    manager = ChoreManager(
        tasks,
        Reminders(before_days=settings.before_days, overdue_days=settings.overdue_days),
        settings.history_limit,
    )
    coordinator = ChoreCoordinator(hass, store, manager, settings, config_entry=entry)
    hass.data[DOMAIN] = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, ["sensor"])
    await coordinator.async_setup()
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, ["sensor"])
    if unloaded:
        coordinator = hass.data.pop(DOMAIN, None)
        if coordinator is not None:
            await coordinator.async_shutdown()
    return unloaded


async def _async_update_listener(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)
```

```python
# custom_components/ha_chore/frontend.py
"""注册卡片静态资源并自动加载。"""
from __future__ import annotations

import logging
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant, callback

from .const import FRONTEND_URL, VERSION

_LOGGER = logging.getLogger(__name__)
FRONTEND_REGISTERED = "ha_chore_frontend_registered"


@callback
def async_register(hass: HomeAssistant) -> None:
    if hass.data.get(FRONTEND_REGISTERED):
        return
    if hass.http is None:
        _LOGGER.warning("HTTP 组件未初始化，跳过卡片资源注册")
        return
    hass.data[FRONTEND_REGISTERED] = True
    asset = Path(__file__).parent / "www" / "ha-chore-card.js"
    hass.http.async_register_static_paths(
        [StaticPathConfig(FRONTEND_URL, str(asset), False)]
    )
    add_extra_js_url(hass, f"{FRONTEND_URL}?v={VERSION}")
```

- [ ] **Step 4: 运行测试确认通过**

Run: `python -m pytest tests/test_init.py tests/test_frontend.py -q`

Expected: `3 passed`。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/__init__.py custom_components/ha_chore/frontend.py \
  tests/test_init.py tests/test_frontend.py
git commit -m "feat: 接入 HA 集成入口与卡片资源

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 17: 自动化蓝图与后端最终验证

**Files:**
- Create: `custom_components/ha_chore/blueprints/automation/ha_chore/notify.yaml`
- Test: `tests/test_blueprint.py`

**Interfaces:**
- Consumes: `EVENT_DUE`、`EVENT_REMINDER`、`EVENT_OVERDUE`
- Produces: 可直接导入的提醒蓝图

- [ ] **Step 1: 写失败测试**

```python
# tests/test_blueprint.py
from pathlib import Path

import yaml

ROOT = Path(__file__).parents[1]
BLUEPRINT = (
    ROOT
    / "custom_components"
    / "ha_chore"
    / "blueprints"
    / "automation"
    / "ha_chore"
    / "notify.yaml"
)


def test_blueprint_structure():
    data = yaml.safe_load(BLUEPRINT.read_text(encoding="utf-8"))
    assert data["blueprint"]["domain"] == "automation"
    assert "notify_service" in data["blueprint"]["input"]
    event_types = {trigger["event_type"] for trigger in data["trigger"]}
    assert event_types == {
        "ha_chore_task_due",
        "ha_chore_task_reminder",
        "ha_chore_task_overdue",
    }
    assert data["action"]
```

- [ ] **Step 2: 运行测试确认失败**

Run: `python -m pytest tests/test_blueprint.py -q`

Expected: FAIL，蓝图文件不存在。

- [ ] **Step 3: 创建蓝图**

```yaml
# custom_components/ha_chore/blueprints/automation/ha_chore/notify.yaml
blueprint:
  name: 周期任务提醒
  description: 在任务到期、提前提醒或逾期时发送通知。
  domain: automation
  input:
    notify_service:
      name: 通知服务
      description: 例如 notify.notify 或 notify.mobile_app_xxx
      selector:
        text:
    notify_title:
      name: 通知标题
      default: 周期任务提醒
      selector:
        text:
    enable_reminder:
      name: 启用提前提醒
      default: true
      selector:
        boolean:
    enable_overdue:
      name: 启用逾期提醒
      default: true
      selector:
        boolean:

trigger:
  - platform: event
    event_type: ha_chore_task_due
    id: due
  - platform: event
    event_type: ha_chore_task_reminder
    id: reminder
  - platform: event
    event_type: ha_chore_task_overdue
    id: overdue

variables:
  task_name: "{{ trigger.event.data.name }}"
  due_date: "{{ trigger.event.data.due_date }}"
  message: >-
    {% if trigger.id == 'due' %}
    「{{ task_name }}」今天到期（{{ due_date }}）
    {% elif trigger.id == 'reminder' %}
    「{{ task_name }}」还有 {{ trigger.event.data.days_before }} 天到期（{{ due_date }}）
    {% else %}
    「{{ task_name }}」已逾期 {{ trigger.event.data.days_overdue }} 天（原定 {{ due_date }}）
    {% endif %}

condition:
  - condition: template
    value_template: >-
      {{ (trigger.id != 'reminder' or enable_reminder)
         and (trigger.id != 'overdue' or enable_overdue) }}

action:
  - service: "{{ notify_service }}"
    data:
      title: "{{ notify_title }}"
      message: "{{ message }}"

mode: queued
max: 20
```

- [ ] **Step 4: 跑完整后端测试与 lint**

Run:

```bash
python -m pytest -q
ruff check custom_components tests
```

Expected: 所有测试通过，ruff 无错误。

- [ ] **Step 5: 提交**

```bash
git add custom_components/ha_chore/blueprints tests/test_blueprint.py
git commit -m "feat: 添加任务提醒蓝图并完成后端验证

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

## 后端完成标准

- `python -m pytest -q` 全部通过。
- `ruff check custom_components tests` 无错误。
- 在 HA 中通过配置流创建条目后：
  - 每个任务出现一个 `sensor`，状态为距到期天数。
  - 存在 `sensor.chore_overdue_count` 与 `sensor.chore_next_due`。
  - 五个服务可调用并返回响应。
  - 到期/提前/逾期/完成事件可在「开发者工具 → 事件」中监听。
  - 蓝图可导入并选择通知服务。
- 重启 HA 后任务、到期日、历史与已发事件标记保持不变。


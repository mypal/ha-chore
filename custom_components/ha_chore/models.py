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

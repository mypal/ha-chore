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

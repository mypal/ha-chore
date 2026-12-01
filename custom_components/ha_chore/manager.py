"""任务管理器：纯领域逻辑，不直接依赖 HA。"""
from __future__ import annotations

import asyncio
from collections.abc import Callable
from datetime import date, datetime
from uuid import uuid4

from .models import (
    CompletionRecord,
    ModelError,
    Notified,
    Recurrence,
    Reminders,
    Task,
)
from .schedule import (
    first_fixed_occurrence,
    next_after_completion,
    next_fixed_occurrence,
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


def _require_text(value: object, field_name: str) -> str:
    if not isinstance(value, str):
        raise ValidationError(f"{field_name} 必须是字符串")
    value = value.strip()
    if not value:
        raise ValidationError(f"{field_name} 不能为空")
    return value


def _optional_category(value: object) -> str | None:
    if value is None:
        return None
    if not isinstance(value, str):
        raise ValidationError("category 必须是字符串")
    return value.strip() or None


def _normalize_tags(value: object) -> list[str]:
    if value is None:
        return []
    if not isinstance(value, list) or any(not isinstance(tag, str) for tag in value):
        raise ValidationError("tags 必须是字符串列表")
    result: list[str] = []
    for tag in value:
        tag = tag.strip()
        if tag and tag not in result:
            result.append(tag)
    return result


def _to_recurrence(value: object) -> Recurrence:
    if isinstance(value, Recurrence):
        return value
    if not isinstance(value, dict):
        raise ValidationError("recurrence 必须是对象或 Recurrence")
    try:
        recurrence = Recurrence.from_dict(value)
    except ModelError as err:
        raise ValidationError(str(err)) from err
    try:
        validate_recurrence(recurrence)
    except ValueError as err:
        raise ValidationError(str(err)) from err
    return recurrence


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
            clean_name = _require_text(name, "任务名称")
            clean_icon = _require_text(icon, "任务图标")
            rec = _to_recurrence(recurrence)

            baseline = (
                _to_date(last_completed_at, "last_completed_at")
                if last_completed_at is not None
                else None
            )
            if baseline is not None and baseline > today:
                raise ValidationError("上次完成日期不能晚于今天")

            explicit_due = _to_date(due_date, "due_date") if due_date is not None else None
            # after_completion 即使显式指定到期日，也需要记录完成基线，默认今天。
            if rec.type == "after_completion" and baseline is None:
                baseline = today
            if explicit_due is not None:
                due = explicit_due
            elif rec.type == "after_completion":
                due = next_after_completion(baseline, rec.interval_days)
            else:
                due = first_fixed_occurrence(rec, today)

            task = Task(
                id=uuid4().hex,
                name=clean_name,
                icon=clean_icon,
                category=_optional_category(category),
                tags=_normalize_tags(tags),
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

            # 先在局部变量中解析并校验全部入参，任一步失败都不改动 task。
            new_name = _require_text(name, "任务名称") if name is not None else task.name
            new_icon = _require_text(icon, "任务图标") if icon is not None else task.icon
            new_category = (
                _optional_category(category) if category is not _UNSET else task.category
            )
            new_tags = _normalize_tags(tags) if tags is not None else task.tags
            new_reminders = (
                _to_reminders(reminders) if reminders is not _UNSET else task.reminders
            )

            # 先解析并校验新周期，再与当前周期比较；仅真正变化时才重算 due
            # 并重置通知状态，避免相同 recurrence 更新导致固定任务跳期。
            new_recurrence = (
                _to_recurrence(recurrence) if recurrence is not None else task.recurrence
            )
            rec_changed = (
                recurrence is not None and new_recurrence != task.recurrence
            )

            new_due: date | None = None
            if due_date is not None:
                new_due = _to_date(due_date, "due_date")
            elif rec_changed:
                if new_recurrence.type == "after_completion":
                    baseline = task.last_completed_at or today
                    new_due = next_after_completion(baseline, new_recurrence.interval_days)
                else:
                    new_due = first_fixed_occurrence(new_recurrence, today)

            # 校验全部通过后一次性写入，保证更新操作的原子性。
            task.name = new_name
            task.icon = new_icon
            task.category = new_category
            task.tags = new_tags
            task.reminders = new_reminders
            task.recurrence = new_recurrence
            if rec_changed and new_recurrence.type == "after_completion":
                task.last_completed_at = task.last_completed_at or today
            if new_due is not None and new_due != task.due_date:
                # 仅在到期日实际变化时重置通知去重状态；到期日不变则保留已通知记录。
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

    def _prune_history(self, task: Task) -> None:
        if self._history_limit and len(task.history) > self._history_limit:
            task.history = task.history[-self._history_limit :]

    @staticmethod
    def _validate_completion_date(task: Task, done: date, today: date) -> None:
        """校验完成/补录日期，完成与预览共用以保证行为一致。"""
        if done > today:
            raise ValidationError("完成日期不能晚于今天")
        # 仅第一类（after_completion）限制补录不得早于上次完成日；
        # 第二类（fixed）允许补录过去日期（spec 4.2）。
        if (
            task.recurrence.type == "after_completion"
            and task.last_completed_at is not None
            and done < task.last_completed_at
        ):
            raise ValidationError("补录日期不能早于上一次完成日期")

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

            self._validate_completion_date(task, done, today)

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
            # spec 仅要求恢复 prev due/last；notified.keys 保持现状不还原。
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
        self._validate_completion_date(task, done, today)
        if task.recurrence.type == "after_completion":
            return next_after_completion(done, task.recurrence.interval_days)
        return next_fixed_occurrence(task.recurrence, max(task.due_date, done))

    def preview_schedule(
        self,
        recurrence: Recurrence | dict,
        last_completed_at: date | str | None = None,
        now: datetime | None = None,
    ) -> date:
        if isinstance(recurrence, Recurrence):
            rec = recurrence
        else:
            try:
                rec = Recurrence.from_dict(recurrence)
            except ModelError as err:
                raise ValidationError(str(err)) from err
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

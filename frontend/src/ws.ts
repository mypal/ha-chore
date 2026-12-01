import type {
  HassLike,
  Recurrence,
  Snapshot,
  TaskDetail,
  TaskSummary,
} from "./types";

export class ChoreApi {
  constructor(private readonly hass: HassLike) {}

  subscribe(callback: (snapshot: Snapshot) => void): Promise<() => void> {
    return this.hass.connection.subscribeMessage(callback, {
      type: "ha_chore/subscribe",
    });
  }

  create(data: Record<string, unknown>): Promise<{ task: TaskSummary }> {
    return this.hass.connection.sendMessagePromise({ type: "ha_chore/create", ...data });
  }

  update(
    taskId: string,
    data: Record<string, unknown>,
  ): Promise<{ task: TaskSummary }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/update",
      task_id: taskId,
      ...data,
    });
  }

  remove(taskId: string): Promise<{ deleted: string }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/delete",
      task_id: taskId,
    });
  }

  complete(
    taskId: string,
    completedAt?: string,
  ): Promise<{ task: TaskSummary }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/complete",
      task_id: taskId,
      ...(completedAt ? { completed_at: completedAt } : {}),
    });
  }

  undoComplete(taskId: string): Promise<{ task: TaskSummary }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/undo_complete",
      task_id: taskId,
    });
  }

  get(taskId: string, offset = 0, limit = 20): Promise<TaskDetail> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/get",
      task_id: taskId,
      history_offset: offset,
      history_limit: limit,
    });
  }

  suggestIcon(name: string): Promise<{ icon: string }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/suggest_icon",
      name,
    });
  }

  previewComplete(
    taskId: string,
    completedAt: string,
  ): Promise<{ next_due: string }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/preview_complete",
      task_id: taskId,
      completed_at: completedAt,
    });
  }

  previewSchedule(
    recurrence: Recurrence,
    lastCompletedAt?: string,
  ): Promise<{ next_due: string }> {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/preview_schedule",
      recurrence,
      ...(lastCompletedAt ? { last_completed_at: lastCompletedAt } : {}),
    });
  }
}

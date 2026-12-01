import { describe, expect, it, vi } from "vitest";
import type { HassLike } from "./types";
import { ChoreApi } from "./ws";

function makeHass() {
  const unsubscribe = vi.fn();
  const subscribeMessage = vi.fn().mockResolvedValue(unsubscribe);
  const sendMessagePromise = vi.fn().mockResolvedValue({});
  const hass = {
    language: "zh-Hans",
    connection: { subscribeMessage, sendMessagePromise },
  } as unknown as HassLike;
  return { hass, unsubscribe, subscribeMessage, sendMessagePromise };
}

describe("ChoreApi", () => {
  it("subscribes to the snapshot stream", async () => {
    const { hass, unsubscribe, subscribeMessage } = makeHass();
    const api = new ChoreApi(hass);
    const callback = vi.fn();
    await expect(api.subscribe(callback)).resolves.toBe(unsubscribe);
    expect(subscribeMessage).toHaveBeenCalledWith(callback, { type: "ha_chore/subscribe" });
  });

  it("omits completed_at when not provided", async () => {
    const { hass, sendMessagePromise } = makeHass();
    const api = new ChoreApi(hass);
    await api.complete("t1");
    expect(sendMessagePromise).toHaveBeenCalledWith({
      type: "ha_chore/complete",
      task_id: "t1",
    });
    await api.complete("t1", "2026-12-01");
    expect(sendMessagePromise).toHaveBeenLastCalledWith({
      type: "ha_chore/complete",
      task_id: "t1",
      completed_at: "2026-12-01",
    });
  });

  it("passes history pagination", async () => {
    const { hass, sendMessagePromise } = makeHass();
    const api = new ChoreApi(hass);
    await api.get("t1", 20, 20);
    expect(sendMessagePromise).toHaveBeenCalledWith({
      type: "ha_chore/get",
      task_id: "t1",
      history_offset: 20,
      history_limit: 20,
    });
  });

  it("requests icon suggestions and completion previews", async () => {
    const { hass, sendMessagePromise } = makeHass();
    const api = new ChoreApi(hass);
    await api.suggestIcon("换滤芯");
    expect(sendMessagePromise).toHaveBeenCalledWith({
      type: "ha_chore/suggest_icon",
      name: "换滤芯",
    });
    await api.previewComplete("t1", "2026-12-05");
    expect(sendMessagePromise).toHaveBeenCalledWith({
      type: "ha_chore/preview_complete",
      task_id: "t1",
      completed_at: "2026-12-05",
    });
  });

  it("previews a draft schedule", async () => {
    const { hass, sendMessagePromise } = makeHass();
    const api = new ChoreApi(hass);
    const recurrence = { type: "fixed" as const, preset: "monthly" as const, day_of_month: 5 };
    await api.previewSchedule(recurrence);
    expect(sendMessagePromise).toHaveBeenCalledWith({
      type: "ha_chore/preview_schedule",
      recurrence,
    });
    await api.previewSchedule(recurrence, "2026-12-01");
    expect(sendMessagePromise).toHaveBeenLastCalledWith({
      type: "ha_chore/preview_schedule",
      recurrence,
      last_completed_at: "2026-12-01",
    });
  });
});

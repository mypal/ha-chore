export * from "./types";
export * from "./i18n";
export * from "./ws";
export * from "./ha-chore-card";
export * from "./editor";

import "./ha-chore-card";
import "./editor";

declare global {
  interface Window {
    customCards?: Array<Record<string, unknown>>;
  }
}

const CARD_TYPE = "ha-chore-card";

// 注册自定义卡片；重复加载时避免重复 push。
window.customCards = window.customCards ?? [];
if (!window.customCards.some((card) => card.type === CARD_TYPE)) {
  window.customCards.push({
    type: CARD_TYPE,
    name: "周期任务",
    description: "记录与展示周期性任务，支持完成循环与固定排期",
    preview: true,
  });
}

import { LitElement, css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { t } from "./i18n";
import type { CardConfig, Filter, HassLike } from "./types";

// 卡片编辑器：渲染标题/筛选/摘要/紧凑四个控件，变更时派发合并后的配置。
@customElement("ha-chore-card-editor")
export class HaChoreCardEditor extends LitElement {
  @property({ attribute: false }) public hass?: HassLike;
  @state() private _config: CardConfig = {};

  // 复制调用方配置，避免外部对象后续修改串扰编辑器状态。
  public setConfig(config: CardConfig): void {
    this._config = { ...config };
  }

  private _update(patch: Partial<CardConfig>): void {
    this._config = { ...this._config, ...patch };
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this._config },
        bubbles: true,
        composed: true,
      }),
    );
  }

  render() {
    const language = this.hass?.language;
    return html`
      <div class="field">
        <label>${t(language, "configTitle")}</label>
        <input
          class="field-title"
          type="text"
          .value=${this._config.title ?? ""}
          @input=${(event: Event) =>
            this._update({ title: (event.target as HTMLInputElement).value })}
        />
      </div>
      <div class="field">
        <label>${t(language, "configFilter")}</label>
        <select
          class="field-filter"
          .value=${this._config.default_filter ?? "all"}
          @change=${(event: Event) =>
            this._update({ default_filter: (event.target as HTMLSelectElement).value as Filter })}
        >
          <option value="all">${t(language, "all")}</option>
          <option value="overdue">${t(language, "overdue")}</option>
          <option value="today">${t(language, "today")}</option>
          <option value="week">${t(language, "week")}</option>
        </select>
      </div>
      <div class="field checkbox">
        <input
          type="checkbox"
          .checked=${this._config.show_summary !== false}
          @change=${(event: Event) =>
            this._update({ show_summary: (event.target as HTMLInputElement).checked })}
        />
        <span>${t(language, "configSummary")}</span>
      </div>
      <div class="field checkbox">
        <input
          type="checkbox"
          .checked=${this._config.compact === true}
          @change=${(event: Event) =>
            this._update({ compact: (event.target as HTMLInputElement).checked })}
        />
        <span>${t(language, "configCompact")}</span>
      </div>
    `;
  }

  static styles = css`
    .field { margin-bottom: 12px; }
    label { display: block; font-size: 11px; color: var(--secondary-text-color); margin-bottom: 4px; }
    input[type="text"], select {
      width: 100%;
      box-sizing: border-box;
      padding: 8px 10px;
      border-radius: 9px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font-size: 12px;
    }
    .checkbox { display: flex; align-items: center; gap: 8px; font-size: 12px; }
    .checkbox input { width: auto; }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-chore-card-editor": HaChoreCardEditor;
  }
}

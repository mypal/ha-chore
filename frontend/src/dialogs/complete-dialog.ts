import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { statusText, t } from "../i18n";
import type { HassLike, TaskSummary } from "../types";
import { todayIso } from "../util";
import { ChoreApi } from "../ws";

@customElement("ha-chore-complete-dialog")
export class CompleteDialog extends LitElement {
  @property({ type: Boolean }) open = false;
  @property({ attribute: false }) task?: TaskSummary;
  @property({ attribute: false }) hass?: HassLike;

  @state() private _date = todayIso();
  @state() private _showDate = false;
  @state() private _nextDue = "";
  @state() private _busy = false;
  @state() private _error = "";

  private _api?: ChoreApi;

  static styles = css`
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 20;
    }
    .dialog {
      width: min(380px, 100%);
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
      border-radius: var(--ha-card-border-radius, 16px);
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.35);
      overflow: hidden;
    }
    header {
      display: flex;
      align-items: center;
      padding: 16px 18px;
      font-weight: 600;
      font-size: 15px;
    }
    header button {
      margin-left: auto;
      background: none;
      border: none;
      color: var(--secondary-text-color);
      font-size: 16px;
      cursor: pointer;
    }
    .body { padding: 0 18px 16px; }
    .task {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px;
      border-radius: 10px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
      margin-bottom: 12px;
    }
    .icon {
      width: 38px;
      height: 38px;
      border-radius: 11px;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .name { font-weight: 600; font-size: 13px; }
    .status { font-size: 11px; color: var(--secondary-text-color); margin-top: 2px; }
    .status.overdue { color: var(--error-color); }
    .date-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 9px 10px;
      border-radius: 10px;
      border: 1px solid var(--divider-color);
      margin-bottom: 8px;
      font-size: 12px;
    }
    .date-row .grow { flex: 1; }
    .date-row button {
      background: none;
      border: none;
      color: var(--primary-color);
      cursor: pointer;
      font-size: 12px;
    }
    input[type="date"] {
      width: 100%;
      padding: 9px 10px;
      border-radius: 10px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      margin-bottom: 8px;
      box-sizing: border-box;
    }
    .preview {
      padding: 9px 10px;
      border-radius: 10px;
      background: rgba(46, 160, 67, 0.12);
      color: var(--success-color, #1a7f37);
      font-size: 11px;
    }
    .error { color: var(--error-color); font-size: 11px; margin-top: 8px; }
    footer {
      display: flex;
      gap: 8px;
      padding: 12px 18px;
      border-top: 1px solid var(--divider-color);
    }
    footer button {
      flex: 1;
      padding: 9px;
      border-radius: 9px;
      border: none;
      cursor: pointer;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: var(--primary-text-color);
      font-size: 12px;
    }
    footer .confirm {
      background: var(--success-color, #2ea043);
      color: #fff;
      font-weight: 600;
    }
    footer button:disabled { opacity: 0.6; cursor: default; }
  `;

  protected updated(changed: PropertyValues<this>): void {
    if (changed.has("open") && this.open) {
      this._date = todayIso();
      this._showDate = false;
      this._nextDue = "";
      this._error = "";
      this._busy = false;
      void this._preview();
    }
  }

  private _apiInstance(): ChoreApi | undefined {
    if (!this._api && this.hass) this._api = new ChoreApi(this.hass);
    return this._api;
  }

  // 预取完成后下次到期日；失败时留空，由模板展示兜底文案。
  // 记录请求时的日期，晚到的旧响应不得覆盖当前日期的预览。
  private async _preview(): Promise<void> {
    if (!this.task) return;
    const requested = this._date;
    try {
      const result = await this._apiInstance()!.previewComplete(this.task.task_id, requested);
      if (this.open && requested === this._date) this._nextDue = result.next_due;
    } catch {
      if (this.open && requested === this._date) this._nextDue = "";
    }
  }

  private async _confirm(): Promise<void> {
    if (!this.task || this._busy) return;
    this._busy = true;
    this._error = "";
    try {
      const result = await this._apiInstance()!.complete(this.task.task_id, this._date);
      this._busy = false;
      // 弹窗可能已被外部关闭；关闭后不再派发成功事件。
      if (!this.open) return;
      this.dispatchEvent(new CustomEvent("completed", { detail: { task: result.task } }));
      this._close();
    } catch (err) {
      this._error = String(err);
    } finally {
      this._busy = false;
    }
  }

  private _close(): void {
    // 提交进行中忽略关闭请求，避免成功回调在关闭后派发事件。
    if (this._busy) return;
    this.dispatchEvent(new CustomEvent("closed"));
  }

  private async _onDateChanged(event: Event): Promise<void> {
    this._date = (event.target as HTMLInputElement).value;
    await this._preview();
  }

  render() {
    if (!this.open || !this.task) return nothing;
    const language = this.hass?.language;
    return html`
      <div class="overlay" @click=${(event: Event) => event.target === event.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          <header>
            <span>${t(language, "completedTitle", { name: this.task.name })}</span>
            <button aria-label=${t(language, "close")} @click=${this._close}>✕</button>
          </header>
          <div class="body">
            <div class="task">
              <div class="icon"><ha-icon .icon=${this.task.icon}></ha-icon></div>
              <div>
                <div class="name">${this.task.name}</div>
                <div class="status ${this.task.days_until_due < 0 ? "overdue" : ""}">
                  ${statusText(this.task.days_until_due, language)}
                </div>
              </div>
            </div>
            <div class="date-row">
              <span>${t(language, "lastCompletedLabel")}</span>
              <span class="grow">${this._date}</span>
              <button @click=${() => (this._showDate = !this._showDate)}>
                ${t(language, "change")}
              </button>
            </div>
            ${this._showDate
              ? html`<input type="date" max=${todayIso()} .value=${this._date} @change=${this._onDateChanged} />`
              : nothing}
            <div class="preview">
              ${this._nextDue
                ? t(language, "previewNextDue", { date: this._nextDue })
                : t(language, "previewPending")}
            </div>
            ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
          </div>
          <footer>
            <button @click=${this._close}>${t(language, "cancel")}</button>
            <button class="confirm" ?disabled=${this._busy} @click=${this._confirm}>
              ${t(language, "confirm")}
            </button>
          </footer>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-chore-complete-dialog": CompleteDialog;
  }
}

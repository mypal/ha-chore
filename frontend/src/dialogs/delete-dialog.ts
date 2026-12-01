import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { t } from "../i18n";
import type { HassLike, TaskSummary } from "../types";
import { ChoreApi } from "../ws";

@customElement("ha-chore-delete-dialog")
export class DeleteDialog extends LitElement {
  @property({ type: Boolean }) open = false;
  @property({ attribute: false }) task?: TaskSummary;
  @property({ attribute: false }) hass?: HassLike;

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
    header { padding: 16px 18px 8px; font-weight: 600; font-size: 15px; }
    .warning {
      margin: 0 18px 16px;
      padding: 10px 12px;
      border-radius: 10px;
      background: rgba(229, 72, 77, 0.12);
      color: var(--error-color);
      font-size: 11px;
      line-height: 1.55;
    }
    .error { color: var(--error-color); font-size: 11px; margin: 0 18px 12px; }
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
    footer .danger {
      background: var(--error-color, #c62828);
      color: #fff;
      font-weight: 600;
    }
    footer button:disabled { opacity: 0.6; cursor: default; }
  `;

  protected updated(changed: PropertyValues<this>): void {
    if (changed.has("open") && this.open) {
      this._busy = false;
      this._error = "";
    }
  }

  private _apiInstance(): ChoreApi | undefined {
    if (!this._api && this.hass) this._api = new ChoreApi(this.hass);
    return this._api;
  }

  private async _confirm(): Promise<void> {
    if (!this.task || this._busy) return;
    this._busy = true;
    this._error = "";
    try {
      await this._apiInstance()!.remove(this.task.task_id);
      this._busy = false;
      // 弹窗可能已被外部关闭；关闭后不再派发成功事件。
      if (!this.open) return;
      this.dispatchEvent(new CustomEvent("deleted", { detail: { task: this.task } }));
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

  render() {
    if (!this.open || !this.task) return nothing;
    const language = this.hass?.language;
    return html`
      <div class="overlay" @click=${(event: Event) => event.target === event.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          <header>${t(language, "deleteTitle", { name: this.task.name })}</header>
          <div class="warning">${t(language, "deleteWarning")}</div>
          ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
          <footer>
            <button @click=${this._close}>${t(language, "cancel")}</button>
            <button class="danger" ?disabled=${this._busy} @click=${this._confirm}>
              ${t(language, "confirmDelete")}
            </button>
          </footer>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-chore-delete-dialog": DeleteDialog;
  }
}

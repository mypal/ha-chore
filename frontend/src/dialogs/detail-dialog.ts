import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { deviationText, statusText, t } from "../i18n";
import type { HassLike, TaskDetail } from "../types";
import { formatPercent } from "../util";
import { ChoreApi } from "../ws";

const INITIAL_SIZE = 5;
const PAGE_SIZE = 20;

@customElement("ha-chore-detail-dialog")
export class DetailDialog extends LitElement {
  @property({ type: Boolean }) open = false;
  @property({ attribute: false }) taskId?: string;
  // 由宿主从快照派生的轻量版本标记；变化时刷新已打开的详情。
  @property({ attribute: false }) version?: string;
  @property({ attribute: false }) hass?: HassLike;

  @state() private _detail?: TaskDetail;
  @state() private _loading = false;
  @state() private _loadingMore = false;
  @state() private _error = "";
  @state() private _busy = false;

  private _api?: ChoreApi;
  private _apiHass?: HassLike;
  // 请求代次：每次加载自增，晚到的旧响应据此作废。
  private _req = 0;
  // 已加载的 taskId 与版本标记，用于在本元素内只触发一次首屏/同版本加载。
  private _loadedTaskId?: string;
  private _loadedVersion?: string;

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
      width: min(440px, 100%);
      max-height: 86vh;
      overflow: auto;
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
      border-radius: var(--ha-card-border-radius, 16px);
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.35);
    }
    header {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 16px 18px 12px;
    }
    header .icon {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    header .name { font-weight: 600; font-size: 15px; }
    header .meta { font-size: 11px; color: var(--secondary-text-color); margin-top: 2px; }
    header button {
      margin-left: auto;
      background: none;
      border: none;
      color: var(--secondary-text-color);
      font-size: 16px;
      cursor: pointer;
    }
    .content { padding: 0 18px 16px; }
    .next {
      display: flex;
      justify-content: space-between;
      padding: 9px 11px;
      border-radius: 10px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
      font-size: 12px;
      margin-bottom: 14px;
    }
    .metrics {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin-bottom: 8px;
    }
    .secondary {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      font-size: 10px;
      color: var(--secondary-text-color);
      margin-bottom: 16px;
    }
    .secondary strong { color: var(--primary-text-color); font-weight: 600; }
    .metric {
      padding: 10px;
      border-radius: 10px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
      text-align: center;
    }
    .metric .value { display: block; font-size: 16px; font-weight: 600; }
    .metric .label { display: block; font-size: 10px; color: var(--secondary-text-color); margin-top: 2px; }
    .section-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .section-title span { font-weight: 400; color: var(--secondary-text-color); font-size: 10px; }
    .timeline { list-style: none; margin: 0; padding: 0; }
    .timeline li {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px 10px;
      padding: 8px 0;
      border-bottom: 1px dashed var(--divider-color);
      font-size: 12px;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--success-color, #2ea043);
      flex-shrink: 0;
    }
    .dot.late { background: var(--error-color, #c62828); }
    .history-main { display: flex; flex-direction: column; gap: 1px; flex: 1; min-width: 0; }
    .timeline .date { font-weight: 500; }
    .timeline .deviation { color: var(--secondary-text-color); font-size: 11px; }
    .timeline .due { color: var(--secondary-text-color); font-size: 10px; }
    .timeline .undo {
      background: none;
      border: 1px solid var(--divider-color);
      border-radius: 7px;
      color: var(--primary-color);
      font-size: 10px;
      padding: 3px 6px;
      cursor: pointer;
      flex-shrink: 0;
    }
    .badge {
      margin-left: auto;
      padding: 2px 6px;
      border-radius: 999px;
      background: rgba(127, 127, 127, 0.16);
      color: var(--secondary-text-color);
      font-size: 10px;
    }
    .empty { color: var(--secondary-text-color); font-size: 12px; padding: 12px 0; }
    .load-more {
      width: 100%;
      margin-top: 8px;
      padding: 8px;
      border-radius: 9px;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--primary-color);
      font-size: 11px;
      cursor: pointer;
    }
    .error { color: var(--error-color); font-size: 11px; margin: 8px 0; }
    footer {
      display: flex;
      gap: 8px;
      padding: 12px 18px;
      border-top: 1px solid var(--divider-color);
      position: sticky;
      bottom: 0;
      background: var(--card-background-color, #fff);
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
    footer .danger { color: var(--error-color); }
    footer button:disabled { opacity: 0.6; cursor: default; }
  `;

  // 在渲染前决定是否触发加载：避免在 updated() 中写 state 造成额外更新周期。
  // hass 晚于 open/taskId 赋值时，等 hass 就绪后再加载。
  // 版本标记变化时重新拉取（offset 0），加载期间保留旧数据避免闪空。
  protected willUpdate(): void {
    if (!this.open) {
      // 关闭时作废在途请求，并允许下次打开时重新加载。
      this._req++;
      this._loadedTaskId = undefined;
      this._loadedVersion = undefined;
      this._loadingMore = false;
      return;
    }
    if (!this.hass || !this.taskId) return;
    if (this._loadedTaskId === this.taskId && this._loadedVersion === this.version) return;
    // 切换任务时清空旧详情；仅版本变化时保留现有数据直至新响应到达。
    if (this._loadedTaskId !== this.taskId) this._detail = undefined;
    this._loadedTaskId = this.taskId;
    this._loadedVersion = this.version;
    this._error = "";
    void this._load(0, false, INITIAL_SIZE);
  }

  // hass 引用变化时重建 API 实例，避免继续使用旧的连接。
  private _apiInstance(): ChoreApi | undefined {
    if (!this.hass) return undefined;
    if (!this._api || this._apiHass !== this.hass) {
      this._api = new ChoreApi(this.hass);
      this._apiHass = this.hass;
    }
    return this._api;
  }

  private async _load(offset: number, append: boolean, limit = PAGE_SIZE): Promise<void> {
    if (!this.taskId) return;
    // 追加加载在按钮刷新前也可能被连点；首个请求未完成时忽略后续点击。
    if (append && this._loadingMore) return;
    const api = this._apiInstance();
    if (!api) return;
    const taskId = this.taskId;
    const req = ++this._req;
    if (append) {
      this._loadingMore = true;
    } else {
      this._loading = true;
      this._loadingMore = false;
    }
    this._error = "";
    try {
      const detail = await api.get(taskId, offset, limit);
      // 旧请求（taskId 切换、关闭或新一轮加载）晚到时直接丢弃。
      if (req !== this._req) return;
      if (append && this._detail) {
        // 按 id 去重，避免分页边界重复追加同一条记录。
        const merged = [...this._detail.history];
        const seen = new Set(merged.map((entry) => entry.id));
        for (const entry of detail.history) {
          if (seen.has(entry.id)) continue;
          seen.add(entry.id);
          merged.push(entry);
        }
        this._detail = { ...detail, history: merged };
      } else {
        this._detail = detail;
      }
    } catch (err) {
      if (req !== this._req) return;
      this._error = String(err);
    } finally {
      if (req === this._req) {
        if (append) this._loadingMore = false;
        else this._loading = false;
      }
    }
  }

  private async _undo(): Promise<void> {
    if (!this.taskId || this._busy) return;
    const api = this._apiInstance();
    if (!api) return;
    this._busy = true;
    this._error = "";
    try {
      await api.undoComplete(this.taskId);
      this.dispatchEvent(new CustomEvent("changed"));
      await this._load(0, false, INITIAL_SIZE);
    } catch (err) {
      this._error = String(err);
    } finally {
      this._busy = false;
    }
  }

  private _close(): void {
    this.dispatchEvent(new CustomEvent("closed"));
  }

  private _retry(): void {
    void this._load(0, false, INITIAL_SIZE);
  }

  private _emitEdit(): void {
    // 只派发与当前 taskId 匹配的详情，避免宿主拿到旧任务。
    if (this._detail && this._detail.task.task_id === this.taskId) {
      this.dispatchEvent(new CustomEvent("edit", { detail: { task: this._detail.task } }));
    }
  }

  private _emitDelete(): void {
    if (this._detail && this._detail.task.task_id === this.taskId) {
      this.dispatchEvent(new CustomEvent("delete", { detail: { task: this._detail.task } }));
    }
  }

  private _metric(value: string, label: string) {
    return html`<div class="metric"><span class="value">${value}</span><span class="label">${label}</span></div>`;
  }

  render() {
    if (!this.open) return nothing;
    const language = this.hass?.language;
    const detail = this._detail;
    return html`
      <div class="overlay" @click=${(event: Event) => event.target === event.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          ${detail
            ? html`
                <header>
                  <div class="icon"><ha-icon .icon=${detail.task.icon}></ha-icon></div>
                  <div>
                    <div class="name">${detail.task.name}</div>
                    <div class="meta">${
                      detail.task.category
                        ? `${detail.task.category} · ${detail.task.recurrence_summary}`
                        : detail.task.recurrence_summary
                    }</div>
                  </div>
                  <button aria-label=${t(language, "close")} @click=${this._close}>✕</button>
                </header>
                <div class="content">
                  <div class="next">
                    <span>${t(language, "nextDue")} · ${detail.task.due_date}</span>
                    <strong>${statusText(detail.task.days_until_due, language)}</strong>
                  </div>
                  <div class="metrics">
                    ${this._metric(String(detail.stats.total), t(language, "statsCompleted"))}
                    ${this._metric(formatPercent(detail.stats.on_time_rate), t(language, "statsOnTime"))}
                    ${this._metric(
                      detail.stats.avg_deviation === null
                        ? "—"
                        : deviationText(detail.stats.avg_deviation, language),
                      t(language, "statsAvgDeviation"),
                    )}
                    ${this._metric(String(detail.stats.current_streak), t(language, "statsStreak"))}
                  </div>
                  <div class="secondary">
                    <span>${t(language, "maxOverdue")} <strong>${detail.stats.max_overdue === null ? "—" : detail.stats.max_overdue}</strong></span>
                    <span>${t(language, "avgInterval")} <strong>${detail.stats.avg_interval === null ? "—" : detail.stats.avg_interval}</strong></span>
                    <span>${t(language, "lastCompleted")} <strong>${detail.stats.last_completed_at ?? "—"}</strong></span>
                  </div>
                  <div class="section-title">
                    <span>${t(language, "history")}</span>
                    <span>${t(language, "historyCount", { n: detail.history_total })}</span>
                  </div>
                  ${detail.history.length === 0
                    ? html`<div class="empty">${t(language, "emptyHistory")}</div>`
                    : html`<ol class="timeline">
                        ${detail.history.map(
                          (entry, index) => html`
                            <li>
                              <span class="dot ${entry.deviation_days > 0 ? "late" : ""}"></span>
                              <div class="history-main">
                                <span class="date">${entry.completed_at}</span>
                                <span class="deviation">${deviationText(entry.deviation_days, language)}</span>
                                <span class="due">${t(language, "dueAtCompletion", { date: entry.due_date_at_completion })}</span>
                              </div>
                              ${entry.retroactive
                                ? html`<span class="badge">${t(language, "retroactive")}</span>`
                                : nothing}
                              ${index === 0
                                ? html`<button class="undo" ?disabled=${this._busy} @click=${this._undo}>
                                    ${t(language, "undo")}
                                  </button>`
                                : nothing}
                            </li>
                          `,
                        )}
                      </ol>`}
                  ${detail.history.length < detail.history_total
                    ? html`<button class="load-more" ?disabled=${this._loadingMore} @click=${() => this._load(detail.history.length, true, PAGE_SIZE)}>
                        ${detail.history.length <= INITIAL_SIZE ? t(language, "viewAll") : t(language, "loadMore")}
                      </button>`
                    : nothing}
                  ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
                </div>
                <footer>
                  <button @click=${this._emitEdit}>${t(language, "edit")}</button>
                  <button class="danger" @click=${this._emitDelete}>${t(language, "delete")}</button>
                </footer>
              `
            : html`
                <div class="content" style="padding-top:16px">
                  ${this._loading
                    ? html`<div class="empty">${t(language, "loading")}</div>`
                    : nothing}
                  ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
                  ${!this._loading
                    ? html`<button class="load-more retry" @click=${this._retry}>
                        ${t(language, "retry")}
                      </button>`
                    : nothing}
                </div>
                <footer><button @click=${this._close}>${t(language, "close")}</button></footer>
              `}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-chore-detail-dialog": DetailDialog;
  }
}

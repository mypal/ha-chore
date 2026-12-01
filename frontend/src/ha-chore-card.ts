import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { collectFacets, filterTasks, sortTasks, summarize, summaryText } from "./data";
import { statusText, t } from "./i18n";
import type { CardConfig, Filter, HassLike, Snapshot, TaskSummary } from "./types";
import { ChoreApi } from "./ws";
// 副作用导入编辑器，确保卡片模块加载时编辑器元素已注册，HA 可据此发现可视化编辑器。
import "./editor";
import "./dialogs/complete-dialog";
import "./dialogs/delete-dialog";
import "./dialogs/detail-dialog";
import "./dialogs/form-dialog";

// 主卡片：订阅快照、筛选列表并编排四个弹窗。
@customElement("ha-chore-card")
export class HaChoreCard extends LitElement {
  @property({ attribute: false }) public hass?: HassLike;
  @property({ attribute: false }) public config?: CardConfig;

  @state() private _snapshot?: Snapshot;
  @state() private _loading = true;
  @state() private _error = "";
  @state() private _filter: Filter = "all";
  @state() private _facet?: { type: "category" | "tag"; value: string };
  @state() private _completeTask?: TaskSummary;
  @state() private _detailTaskId?: string;
  @state() private _formTask?: TaskSummary | null;
  @state() private _formOpen = false;
  @state() private _deleteTask?: TaskSummary;

  private _unsubscribe?: () => void;
  // 订阅进行中标记与代次，避免并发 updated()/重连造成重复订阅或旧回调串扰。
  private _subscribing = false;
  private _subToken = 0;

  public setConfig(config: CardConfig): void {
    this.config = config;
    if (config.default_filter) this._filter = config.default_filter;
  }

  // 告诉 HA 可视化编辑器使用的元素；编辑器已通过顶部副作用导入注册。
  static getConfigElement(): HTMLElement {
    return document.createElement("ha-chore-card-editor");
  }

  static getStubConfig(): CardConfig {
    return { default_filter: "all", show_summary: true, compact: false };
  }

  public getCardSize(): number {
    const count = this._snapshot?.tasks.length ?? 0;
    return 2 + Math.min(count, 8);
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hass && !this._unsubscribe && !this._subscribing) void this._subscribe();
  }

  disconnectedCallback(): void {
    // 代次自增使仍在途的订阅在完成后立即退订。
    this._subToken += 1;
    this._unsubscribe?.();
    this._unsubscribe = undefined;
    this._subscribing = false;
    super.disconnectedCallback();
  }

  protected updated(changed: PropertyValues<this>): void {
    if (changed.has("hass") && this.hass && !this._unsubscribe && !this._subscribing) {
      void this._subscribe();
    }
  }

  private async _subscribe(): Promise<void> {
    if (!this.hass || this._subscribing) return;
    this._subscribing = true;
    const token = ++this._subToken;
    this._error = "";
    try {
      const unsubscribe = await new ChoreApi(this.hass).subscribe((snapshot) => {
        if (token !== this._subToken) return;
        this._snapshot = snapshot;
        this._loading = false;
      });
      if (token !== this._subToken) {
        // 订阅返回前已断开或已重新订阅，直接丢弃。
        unsubscribe();
        return;
      }
      this._unsubscribe = unsubscribe;
    } catch (err) {
      if (token === this._subToken) {
        this._error = String(err);
        this._loading = false;
      }
    } finally {
      if (token === this._subToken) this._subscribing = false;
    }
  }

  private _toast(message: string): void {
    this.dispatchEvent(
      new CustomEvent("hass-notification", {
        detail: { message },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _setFilter(filter: Filter): void {
    this._filter = filter;
  }

  private _toggleFacet(facet: { type: "category" | "tag"; value: string }): void {
    if (this._facet?.type === facet.type && this._facet.value === facet.value) {
      this._facet = undefined;
    } else {
      this._facet = facet;
    }
  }

  // 各弹窗互斥打开，避免层叠与状态串扰。
  private _openComplete(task: TaskSummary): void {
    this._detailTaskId = undefined;
    this._formOpen = false;
    this._deleteTask = undefined;
    this._completeTask = task;
  }

  private _openDetail(task: TaskSummary): void {
    this._completeTask = undefined;
    this._formOpen = false;
    this._deleteTask = undefined;
    this._detailTaskId = task.task_id;
  }

  private _openCreate(): void {
    this._completeTask = undefined;
    this._detailTaskId = undefined;
    this._deleteTask = undefined;
    this._formTask = null;
    this._formOpen = true;
  }

  private _openEdit(task: TaskSummary): void {
    this._completeTask = undefined;
    this._detailTaskId = undefined;
    this._deleteTask = undefined;
    this._formTask = task;
    this._formOpen = true;
  }

  private _openDelete(task: TaskSummary): void {
    this._completeTask = undefined;
    this._detailTaskId = undefined;
    this._formOpen = false;
    this._deleteTask = task;
  }

  // 从当前快照派生详情版本标记，供已打开的弹窗在任务数据变化时刷新。
  private _detailVersion(): string | undefined {
    const taskId = this._detailTaskId;
    if (!taskId) return undefined;
    const task = this._snapshot?.tasks.find((item) => item.task_id === taskId);
    if (!task) return undefined;
    return `${task.due_date}|${task.last_completed_at ?? ""}|${task.status}|${task.name}`;
  }

  private _renderFilterButton(filter: Filter, label: string, count: number) {
    return html`
      <button
        class="filter ${this._filter === filter ? "active" : ""}"
        data-filter=${filter}
        @click=${() => this._setFilter(filter)}
      >
        ${label}<span class="count">${count}</span>
      </button>
    `;
  }

  private _renderRow(task: TaskSummary, language: string | undefined) {
    const overdue = task.days_until_due < 0;
    return html`
      <div
        class="task-row ${overdue ? "overdue" : ""}"
        data-task-id=${task.task_id}
        @click=${() => this._openDetail(task)}
      >
        <div class="icon"><ha-icon .icon=${task.icon}></ha-icon></div>
        <div class="main">
          <div class="name">${task.name}</div>
          <div class="meta">${task.category ?? task.recurrence_summary}</div>
        </div>
        <div class="status">${statusText(task.days_until_due, language)}</div>
        <button
          class="complete"
          aria-label=${t(language, "complete")}
          @click=${(event: Event) => {
            event.stopPropagation();
            this._openComplete(task);
          }}
        >
          ✓
        </button>
      </div>
    `;
  }

  render() {
    const language = this.hass?.language;
    const tasks = this._snapshot?.tasks ?? [];
    const counts = summarize(tasks);
    const facets = collectFacets(tasks);
    const existingCategories = facets.filter((facet) => facet.type === "category").map((facet) => facet.value);
    const existingTags = facets.filter((facet) => facet.type === "tag").map((facet) => facet.value);
    const visible = sortTasks(filterTasks(tasks, this._filter, this._facet));
    return html`
      <ha-card class=${this.config?.compact ? "compact" : ""}>
        <div class="header">
          <div class="header-main">
            <div class="title">${this.config?.title ?? t(language, "title")}</div>
            ${this.config?.show_summary === false
              ? nothing
              : html`<div class="summary">${summaryText(tasks, language ?? "en")}</div>`}
          </div>
          <button class="add" aria-label=${t(language, "addTask")} @click=${this._openCreate}>＋</button>
        </div>
        <div class="filters">
          ${this._renderFilterButton("all", t(language, "all"), tasks.length)}
          ${this._renderFilterButton("overdue", t(language, "overdue"), counts.overdue)}
          ${this._renderFilterButton("today", t(language, "today"), counts.today)}
          ${this._renderFilterButton("week", t(language, "week"), counts.week)}
        </div>
        ${facets.length > 0
          ? html`<div class="facets">
              ${facets.map(
                (facet) => html`
                  <button
                    class="chip ${this._facet?.type === facet.type && this._facet.value === facet.value ? "active" : ""}"
                    @click=${() => this._toggleFacet(facet)}
                  >
                    ${facet.value}
                  </button>
                `,
              )}
            </div>`
          : nothing}
        ${this._loading
          ? html`<div class="state">${t(language, "loading")}</div>`
          : this._error
            ? html`<div class="state error">${this._error}</div>`
            : visible.length === 0
              ? html`<div class="state">${t(language, tasks.length === 0 ? "noTasks" : "noMatches")}</div>`
              : html`<div class="list">${visible.map((task) => this._renderRow(task, language))}</div>`}
      </ha-card>
      <ha-chore-complete-dialog
        .hass=${this.hass}
        .task=${this._completeTask}
        .open=${Boolean(this._completeTask)}
        @closed=${() => (this._completeTask = undefined)}
        @completed=${() => this._toast(t(language, "completedToast"))}
      ></ha-chore-complete-dialog>
      <ha-chore-detail-dialog
        .hass=${this.hass}
        .taskId=${this._detailTaskId}
        .version=${this._detailVersion()}
        .open=${Boolean(this._detailTaskId)}
        @closed=${() => (this._detailTaskId = undefined)}
        @edit=${(event: CustomEvent<{ task: TaskSummary }>) => this._openEdit(event.detail.task)}
        @delete=${(event: CustomEvent<{ task: TaskSummary }>) => this._openDelete(event.detail.task)}
        @changed=${() => this._toast(t(language, "undoneToast"))}
      ></ha-chore-detail-dialog>
      <ha-chore-form-dialog
        .hass=${this.hass}
        .task=${this._formTask ?? undefined}
        .existingCategories=${existingCategories}
        .existingTags=${existingTags}
        .open=${this._formOpen}
        @closed=${() => (this._formOpen = false)}
        @saved=${() => {
          this._formOpen = false;
          this._toast(t(language, "savedToast"));
        }}
      ></ha-chore-form-dialog>
      <ha-chore-delete-dialog
        .hass=${this.hass}
        .task=${this._deleteTask}
        .open=${Boolean(this._deleteTask)}
        @closed=${() => (this._deleteTask = undefined)}
        @deleted=${() => this._toast(t(language, "deletedToast"))}
      ></ha-chore-delete-dialog>
    `;
  }

  static styles = css`
    :host { display: block; }
    ha-card { overflow: hidden; position: relative; }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 16px 8px;
    }
    .header-main {
      display: flex;
      align-items: baseline;
      gap: 8px;
      min-width: 0;
      flex: 1;
      overflow: hidden;
    }
    .title {
      font-size: 15px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .summary {
      font-size: 11px;
      color: var(--secondary-text-color);
      white-space: nowrap;
      flex-shrink: 0;
    }
    .add {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: none;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      font-size: 16px;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      cursor: pointer;
      flex-shrink: 0;
    }
    .filters {
      display: flex;
      gap: 6px;
      padding: 0 16px 8px;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .filters::-webkit-scrollbar { display: none; }
    .filter { flex-shrink: 0; }
    .filter {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 5px 9px;
      border-radius: 999px;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--secondary-text-color);
      font-size: 11px;
      cursor: pointer;
    }
    .filter.active {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .count { font-size: 10px; opacity: 0.75; }
    .facets {
      display: flex;
      gap: 6px;
      padding: 0 16px 8px;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .facets::-webkit-scrollbar { display: none; }
    .chip {
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--secondary-text-color);
      font-size: 10px;
      cursor: pointer;
    }
    .chip.active { border-color: var(--primary-color); color: var(--primary-color); }
    .chip { flex-shrink: 0; }
    .list { padding: 0 8px 10px; }
    .task-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 8px;
      border-radius: 10px;
      cursor: pointer;
    }
    .task-row:hover { background: var(--secondary-background-color, rgba(127, 127, 127, 0.06)); }
    .task-row.overdue {
      background: rgba(229, 72, 77, 0.1);
      margin-bottom: 2px;
    }
    .task-row.overdue:hover {
      background: rgba(229, 72, 77, 0.15);
    }
    ha-card.compact .task-row { padding-top: 6px; padding-bottom: 6px; }
    ha-card.compact .meta { display: none; }
    .icon {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: var(--primary-color);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .main { flex: 1; min-width: 0; }
    .name { font-size: 13px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .meta { font-size: 10px; color: var(--secondary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .status { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; }
    .task-row.overdue .status { color: var(--error-color); font-weight: 600; }
    .complete {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--secondary-text-color, #8c8c8c);
      font-size: 13px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      cursor: pointer;
      flex-shrink: 0;
    }
    .complete:hover {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
    }
    .state { padding: 22px 16px; text-align: center; font-size: 12px; color: var(--secondary-text-color); }
    .state.error { color: var(--error-color); }
    @media (max-width: 360px) {
      .status { display: none; }
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-chore-card": HaChoreCard;
  }
}

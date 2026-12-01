import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { t } from "../i18n";
import type { HassLike, Recurrence, TaskSummary } from "../types";
import { todayIso } from "../util";
import { ChoreApi } from "../ws";

type RecurrenceType = "after_completion" | "fixed";
type Preset = "every_n_days" | "weekly" | "monthly" | "yearly" | "cron";

const WEEKDAY_LABELS_ZH = ["一", "二", "三", "四", "五", "六", "日"];
const WEEKDAY_LABELS_EN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function weekdayLabels(language: string | undefined): string[] {
  return language?.toLowerCase().startsWith("zh") ? WEEKDAY_LABELS_ZH : WEEKDAY_LABELS_EN;
}

@customElement("ha-chore-form-dialog")
export class TaskFormDialog extends LitElement {
  @property({ type: Boolean }) open = false;
  @property({ attribute: false }) task?: TaskSummary;
  @property({ attribute: false }) hass?: HassLike;
  @property({ attribute: false }) existingCategories: string[] = [];
  @property({ attribute: false }) existingTags: string[] = [];

  @state() private _name = "";
  @state() private _icon = "mdi:calendar-check";
  @state() private _category = "";
  @state() private _categoryOpen = false;
  @state() private _tagList: string[] = [];
  @state() private _tagDraft = "";
  @state() private _tagsOpen = false;
  @state() private _type: RecurrenceType = "after_completion";
  @state() private _preset: Preset = "monthly";
  @state() private _interval = 7;
  @state() private _startDate = todayIso();
  @state() private _weekdays: number[] = [1];
  @state() private _dayOfMonth = 1;
  @state() private _month = 1;
  @state() private _day = 1;
  @state() private _cron = "0 0 1 * *";
  @state() private _lastCompleted = "";
  @state() private _dueDate = "";
  @state() private _initialDueDate = "";
  @state() private _inherit = true;
  @state() private _beforeDays: number[] = [];
  @state() private _beforeDraft = "";
  @state() private _overdueDays: number[] = [];
  @state() private _overdueDraft = "";
  @state() private _error = "";
  @state() private _busy = false;
  @state() private _iconTouched = false;
  @state() private _suggesting = false;
  @state() private _nextDue = "";
  @state() private _previewKey = "";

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
      width: min(460px, 100%);
      max-height: 90vh;
      overflow: auto;
      background: var(--card-background-color, #fff);
      color: var(--primary-text-color);
      border-radius: var(--ha-card-border-radius, 16px);
      box-shadow: 0 16px 42px rgba(0, 0, 0, 0.35);
    }
    header {
      display: flex;
      align-items: center;
      padding: 16px 18px 8px;
      font-weight: 600;
      font-size: 15px;
      position: sticky;
      top: 0;
      background: var(--card-background-color, #fff);
      z-index: 1;
    }
    header button {
      margin-left: auto;
      background: none;
      border: none;
      color: var(--secondary-text-color);
      font-size: 16px;
      cursor: pointer;
    }
    .content { padding: 4px 18px 16px; }
    .field { margin-bottom: 12px; }
    label { display: block; font-size: 11px; color: var(--secondary-text-color); margin-bottom: 5px; }
    input[type="text"], input[type="number"], input[type="date"], select {
      width: 100%;
      box-sizing: border-box;
      padding: 9px 10px;
      border-radius: 10px;
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font-size: 13px;
    }
    .row { display: flex; gap: 8px; }
    .row > * { flex: 1; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip {
      padding: 6px 10px;
      border-radius: 999px;
      border: 1px solid var(--divider-color);
      background: none;
      color: var(--primary-text-color);
      font-size: 11px;
      cursor: pointer;
    }
    .chip.active {
      background: var(--primary-color);
      border-color: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
      padding: 6px;
      border: 1px solid var(--divider-color);
      border-radius: 10px;
    }
    .tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 7px;
      border-radius: 999px;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      font-size: 11px;
    }
    .tag button {
      background: none;
      border: none;
      color: var(--secondary-text-color);
      cursor: pointer;
      font-size: 11px;
      padding: 0;
    }
    .tags input {
      flex: 1;
      min-width: 80px;
      border: none;
      background: none;
      color: var(--primary-text-color);
      font-size: 12px;
      padding: 3px;
      outline: none;
    }
    .dropdown-wrap { position: relative; }
    .dropdown {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      max-height: 160px;
      overflow-y: auto;
      background: var(--card-background-color, #fff);
      border: 1px solid var(--divider-color);
      border-radius: 10px;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.18);
      z-index: 5;
      padding: 4px;
    }
    .dropdown-item {
      display: block;
      width: 100%;
      text-align: left;
      padding: 7px 9px;
      border: none;
      border-radius: 7px;
      background: none;
      color: var(--primary-text-color);
      font-size: 12px;
      cursor: pointer;
    }
    .dropdown-item:hover {
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
    }
    .dropdown-item.selected {
      color: var(--primary-color);
      font-weight: 600;
    }
    .hint { font-size: 10px; color: var(--secondary-text-color); margin-top: 4px; }
    .preview {
      padding: 9px 10px;
      border-radius: 10px;
      background: rgba(46, 160, 67, 0.12);
      color: var(--success-color, #1a7f37);
      font-size: 11px;
      margin-bottom: 12px;
    }
    .checkbox {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      margin-bottom: 8px;
    }
    .checkbox input { width: auto; }
    .error {
      padding: 8px 10px;
      border-radius: 9px;
      background: rgba(229, 72, 77, 0.12);
      color: var(--error-color);
      font-size: 11px;
      margin-bottom: 10px;
    }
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
      padding: 10px;
      border-radius: 9px;
      border: none;
      cursor: pointer;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      color: var(--primary-text-color);
      font-size: 12px;
    }
    footer .save { background: var(--primary-color); color: var(--text-primary-color, #fff); font-weight: 600; }
    footer button:disabled { opacity: 0.6; cursor: default; }
  `;

  protected updated(changed: PropertyValues<this>): void {
    if (this.open && (changed.has("open") || changed.has("task"))) {
      this._reset();
    }
    if (this.open) {
      const key = this._draftKey();
      if (key !== this._previewKey) {
        this._previewKey = key;
        void this._refreshPreview(key);
      }
    }
  }

  private _reset(): void {
    const task = this.task;
    this._error = "";
    this._busy = false;
    this._suggesting = false;
    this._iconTouched = Boolean(task);
    this._type = "after_completion";
    this._preset = "monthly";
    this._interval = 7;
    this._startDate = todayIso();
    this._weekdays = [1];
    this._dayOfMonth = 1;
    this._month = 1;
    this._day = 1;
    this._cron = "0 0 1 * *";
    this._inherit = true;
    this._beforeDays = [];
    this._beforeDraft = "";
    this._overdueDays = [];
    this._overdueDraft = "";
    this._dueDate = "";
    this._initialDueDate = "";
    this._lastCompleted = "";
    this._nextDue = "";
    this._previewKey = "";
    this._name = "";
    this._icon = "mdi:calendar-check";
    this._category = "";
    this._categoryOpen = false;
    this._tagList = [];
    this._tagDraft = "";
    this._tagsOpen = false;
    if (!task) {
      this._lastCompleted = todayIso();
      return;
    }

    this._name = task.name;
    this._icon = task.icon;
    this._category = task.category ?? "";
    this._tagList = [...task.tags];
    this._dueDate = task.due_date;
    this._initialDueDate = task.due_date;
    this._lastCompleted = task.last_completed_at ?? "";
    this._inherit = task.reminders.before_days === null && task.reminders.overdue_days === null;
    this._beforeDays = [...(task.reminders.before_days ?? [])];
    this._overdueDays = [...(task.reminders.overdue_days ?? [])];
    const recurrence = task.recurrence;
    if (recurrence.type === "after_completion") {
      this._type = "after_completion";
      this._interval = recurrence.interval_days ?? 7;
      return;
    }
    this._type = "fixed";
    if (recurrence.cron) {
      this._preset = "cron";
      this._cron = recurrence.cron;
      return;
    }
    this._preset = recurrence.preset ?? "monthly";
    this._interval = recurrence.interval_days ?? 7;
    this._startDate = recurrence.start_date ?? todayIso();
    this._weekdays = recurrence.weekdays ?? [1];
    this._dayOfMonth = recurrence.day_of_month ?? 1;
    this._month = recurrence.month ?? 1;
    this._day = recurrence.day ?? 1;
  }

  private _apiInstance(): ChoreApi | undefined {
    if (!this._api && this.hass) this._api = new ChoreApi(this.hass);
    return this._api;
  }

  private _draftKey(): string {
    return JSON.stringify([
      this._type,
      this._preset,
      this._interval,
      this._startDate,
      this._weekdays,
      this._dayOfMonth,
      this._month,
      this._day,
      this._cron,
      this._lastCompleted,
    ]);
  }

  private _draftRecurrence(): Recurrence | null {
    if (this._type === "after_completion") {
      return { type: "after_completion", interval_days: this._interval };
    }
    switch (this._preset) {
      case "every_n_days":
        return {
          type: "fixed",
          preset: "every_n_days",
          interval_days: this._interval,
          start_date: this._startDate,
        };
      case "weekly":
        if (this._weekdays.length === 0) return null;
        return {
          type: "fixed",
          preset: "weekly",
          weekdays: [...this._weekdays].sort((a, b) => a - b),
          start_date: this._startDate,
        };
      case "monthly":
        return { type: "fixed", preset: "monthly", day_of_month: this._dayOfMonth };
      case "yearly":
        return { type: "fixed", preset: "yearly", month: this._month, day: this._day };
      case "cron":
        return { type: "fixed", cron: this._cron.trim() };
      default:
        return null;
    }
  }

  // 排期预览携带发起时的草稿 key；晚到的旧响应不得覆盖当前草稿的预览。
  private async _refreshPreview(key: string): Promise<void> {
    const applies = () => this.open && key === this._previewKey;
    const recurrence = this._draftRecurrence();
    if (!recurrence) {
      if (applies()) this._nextDue = "";
      return;
    }
    const api = this._apiInstance();
    if (!api) return;
    const lastCompleted =
      this._type === "after_completion" && this._lastCompleted ? this._lastCompleted : undefined;
    try {
      const result = await api.previewSchedule(recurrence, lastCompleted);
      if (applies()) this._nextDue = result.next_due;
    } catch {
      if (applies()) this._nextDue = "";
    }
  }

  private _selectTag(tag: string): void {
    if (!this._tagList.includes(tag)) this._tagList = [...this._tagList, tag];
    this._tagDraft = "";
  }

  private _addTag(): void {
    const tag = this._tagDraft.trim();
    if (!tag) return;
    this._selectTag(tag);
  }

  private _removeTag(tag: string): void {
    this._tagList = this._tagList.filter((value) => value !== tag);
  }

  private _filteredOptions(options: string[], query: string, exclude: string[] = []): string[] {
    const needle = query.trim().toLowerCase();
    return options.filter(
      (item) => !exclude.includes(item) && (!needle || item.toLowerCase().includes(needle)),
    );
  }

  private _renderDropdown(
    className: string,
    options: string[],
    onSelect: (value: string) => void,
    selectedValue?: string,
  ) {
    if (options.length === 0) return nothing;
    return html`
      <div class="dropdown ${className}">
        ${options.map(
          (option) => html`
            <button
              type="button"
              class="dropdown-item ${option === selectedValue ? "selected" : ""}"
              @mousedown=${(event: Event) => event.preventDefault()}
              @click=${() => onSelect(option)}
            >
              ${option}
            </button>
          `,
        )}
      </div>
    `;
  }

  private _addReminder(kind: "before" | "overdue"): void {
    const language = this.hass?.language;
    const draft = kind === "before" ? this._beforeDraft : this._overdueDraft;
    if (!/^\d+$/.test(draft.trim())) {
      this._error = t(language, "invalidReminder");
      return;
    }
    const days = Number(draft);
    const current = kind === "before" ? this._beforeDays : this._overdueDays;
    if (!current.includes(days)) {
      const next = [...current, days].sort((a, b) => a - b);
      if (kind === "before") this._beforeDays = next;
      else this._overdueDays = next;
    }
    if (kind === "before") this._beforeDraft = "";
    else this._overdueDraft = "";
    this._error = "";
  }

  private _removeReminder(kind: "before" | "overdue", days: number): void {
    if (kind === "before") {
      this._beforeDays = this._beforeDays.filter((value) => value !== days);
    } else {
      this._overdueDays = this._overdueDays.filter((value) => value !== days);
    }
  }

  private _buildRecurrence(language: string | undefined): Recurrence | null {
    if (this._type === "after_completion") {
      if (!Number.isInteger(this._interval) || this._interval < 1) {
        this._error = t(language, "errorInterval");
        return null;
      }
      return { type: "after_completion", interval_days: this._interval };
    }
    switch (this._preset) {
      case "every_n_days":
        if (!Number.isInteger(this._interval) || this._interval < 1) {
          this._error = t(language, "errorInterval");
          return null;
        }
        return {
          type: "fixed",
          preset: "every_n_days",
          interval_days: this._interval,
          start_date: this._startDate,
        };
      case "weekly":
        if (this._weekdays.length === 0) {
          this._error = t(language, "errorWeekday");
          return null;
        }
        return {
          type: "fixed",
          preset: "weekly",
          weekdays: [...this._weekdays].sort((a, b) => a - b),
          start_date: this._startDate,
        };
      case "monthly":
        if (this._dayOfMonth < 1 || this._dayOfMonth > 31) {
          this._error = t(language, "errorYearly");
          return null;
        }
        return { type: "fixed", preset: "monthly", day_of_month: this._dayOfMonth };
      case "yearly":
        if (this._month < 1 || this._month > 12 || this._day < 1 || this._day > 31) {
          this._error = t(language, "errorYearly");
          return null;
        }
        return { type: "fixed", preset: "yearly", month: this._month, day: this._day };
      case "cron":
        if (this._cron.trim().split(/\s+/).length !== 5) {
          this._error = t(language, "errorCron");
          return null;
        }
        return { type: "fixed", cron: this._cron.trim() };
      default:
        this._error = t(language, "errorYearly");
        return null;
    }
  }

  private async _save(): Promise<void> {
    // 防重入：按钮 disabled 之外再兜底，避免同帧双击重复提交。
    if (this._busy) return;
    const language = this.hass?.language;
    this._error = "";
    const name = this._name.trim();
    if (!name) {
      this._error = t(language, "errorName");
      return;
    }
    const recurrence = this._buildRecurrence(language);
    if (!recurrence) return;

    const payload: Record<string, unknown> = {
      name,
      icon: this._icon || "mdi:calendar-check",
      category: this._category.trim() || null,
      tags: [...this._tagList],
      recurrence,
      reminders: this._inherit
        ? null
        : {
            before_days: [...this._beforeDays],
            overdue_days: [...this._overdueDays],
          },
    };
    if (this._dueDate && this._dueDate !== this._initialDueDate) {
      payload.due_date = this._dueDate;
    }
    if (!this.task && this._type === "after_completion" && this._lastCompleted) {
      payload.last_completed_at = this._lastCompleted;
    }

    this._busy = true;
    try {
      const result = this.task
        ? await this._apiInstance()!.update(this.task.task_id, payload)
        : await this._apiInstance()!.create(payload);
      this._busy = false;
      // 弹窗可能已被外部关闭；关闭后不再派发成功事件。
      if (!this.open) return;
      this.dispatchEvent(new CustomEvent("saved", { detail: { task: result.task } }));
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

  private async _suggestIcon(): Promise<void> {
    if (this._iconTouched || !this._name.trim()) return;
    this._suggesting = true;
    try {
      const result = await this._apiInstance()!.suggestIcon(this._name.trim());
      if (!this._iconTouched && result.icon) this._icon = result.icon;
    } catch {
      // 建议失败不影响手动选择
    } finally {
      this._suggesting = false;
    }
  }

  private _toggleWeekday(index: number): void {
    if (this._weekdays.includes(index)) {
      this._weekdays = this._weekdays.filter((value) => value !== index);
    } else {
      this._weekdays = [...this._weekdays, index];
    }
  }

  private _chip(active: boolean, label: string, onClick: () => void) {
    return html`<button class="chip ${active ? "active" : ""}" @click=${onClick}>${label}</button>`;
  }

  render() {
    if (!this.open) return nothing;
    const language = this.hass?.language;
    const labels = weekdayLabels(language);
    return html`
      <div class="overlay" @click=${(event: Event) => event.target === event.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          <header>
            <span>${this.task ? t(language, "editTitle") : t(language, "createTitle")}</span>
            <button aria-label=${t(language, "close")} @click=${this._close}>✕</button>
          </header>
          <div class="content">
            ${this._error ? html`<div class="error">${this._error}</div>` : nothing}
            <div class="field">
              <label>${t(language, "nameLabel")}</label>
              <input
                class="field-name"
                type="text"
                .value=${this._name}
                @input=${(event: Event) => (this._name = (event.target as HTMLInputElement).value)}
                @blur=${this._suggestIcon}
              />
            </div>
            <div class="field">
              <label>${t(language, "iconLabel")}</label>
              ${customElements.get("ha-icon-picker")
                ? html`<ha-icon-picker
                    .hass=${this.hass}
                    .value=${this._icon}
                    @value-changed=${(event: CustomEvent<{ value: string }>) => {
                      this._icon = event.detail.value;
                      this._iconTouched = true;
                    }}
                  ></ha-icon-picker>`
                : html`<input
                    class="field-icon"
                    type="text"
                    placeholder="mdi:calendar-check"
                    .value=${this._icon}
                    @input=${(event: Event) => {
                      this._icon = (event.target as HTMLInputElement).value;
                      this._iconTouched = true;
                    }}
                  />`}
              ${this._suggesting ? html`<div class="hint">${t(language, "iconSuggesting")}</div>` : nothing}
            </div>
            <div class="row">
              <div class="field">
                <label>${t(language, "categoryLabel")}</label>
                <div class="dropdown-wrap">
                  <input
                    class="field-category"
                    type="text"
                    .value=${this._category}
                    @focus=${() => (this._categoryOpen = true)}
                    @blur=${() => (this._categoryOpen = false)}
                    @input=${(event: Event) => {
                      this._category = (event.target as HTMLInputElement).value;
                      this._categoryOpen = true;
                    }}
                    @keydown=${(event: KeyboardEvent) => {
                      if (event.key === "Escape") this._categoryOpen = false;
                    }}
                  />
                  ${this._categoryOpen
                    ? this._renderDropdown(
                        "category-dropdown",
                        this._filteredOptions(this.existingCategories, this._category),
                        (value) => {
                          this._category = value;
                          this._categoryOpen = false;
                        },
                        this._category.trim(),
                      )
                    : nothing}
                </div>
              </div>
              <div class="field">
                <label>${t(language, "tagsLabel")}</label>
                <div class="dropdown-wrap">
                  <div class="tags">
                    ${this._tagList.map(
                      (tag) => html`<span class="tag">
                        ${tag}
                        <button type="button" @click=${() => this._removeTag(tag)}>×</button>
                      </span>`,
                    )}
                    <input
                      class="tag-input"
                      type="text"
                      placeholder=${t(language, "tagsHint")}
                      .value=${this._tagDraft}
                      @focus=${() => (this._tagsOpen = true)}
                      @blur=${() => (this._tagsOpen = false)}
                      @input=${(event: Event) => {
                        this._tagDraft = (event.target as HTMLInputElement).value;
                        this._tagsOpen = true;
                      }}
                      @keydown=${(event: KeyboardEvent) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          this._addTag();
                        } else if (event.key === "Escape") {
                          this._tagsOpen = false;
                        }
                      }}
                    />
                  </div>
                  ${this._tagsOpen
                    ? this._renderDropdown(
                        "tags-dropdown",
                        this._filteredOptions(this.existingTags, this._tagDraft, this._tagList),
                        (value) => this._selectTag(value),
                      )
                    : nothing}
                </div>
              </div>
            </div>
            <div class="field">
              <label>${t(language, "recurrenceLabel")}</label>
              <div class="chips">
                ${this._chip(
                  this._type === "after_completion",
                  t(language, "afterCompletion"),
                  () => (this._type = "after_completion"),
                )}
                ${this._chip(this._type === "fixed", t(language, "fixedDate"), () => (this._type = "fixed"))}
              </div>
            </div>
            ${this._type === "after_completion"
              ? html`
                  <div class="row">
                    <div class="field">
                      <label>${t(language, "intervalDays", { n: this._interval })}</label>
                      <input
                        class="field-interval"
                        type="number"
                        min="1"
                        .value=${String(this._interval)}
                        @input=${(event: Event) => (this._interval = Number((event.target as HTMLInputElement).value))}
                      />
                    </div>
                    <div class="field">
                      <label>${t(language, "lastCompletedLabel")}</label>
                      <input
                        type="date"
                        max=${todayIso()}
                        ?disabled=${Boolean(this.task)}
                        .value=${this._lastCompleted}
                        @change=${(event: Event) => (this._lastCompleted = (event.target as HTMLInputElement).value)}
                      />
                    </div>
                  </div>
                `
              : html`
                  <div class="field">
                    <div class="chips">
                      ${this._chip(this._preset === "every_n_days", t(language, "everyNDays"), () => (this._preset = "every_n_days"))}
                      ${this._chip(this._preset === "weekly", t(language, "weekly"), () => (this._preset = "weekly"))}
                      ${this._chip(this._preset === "monthly", t(language, "monthly"), () => (this._preset = "monthly"))}
                      ${this._chip(this._preset === "yearly", t(language, "yearly"), () => (this._preset = "yearly"))}
                      ${this._chip(this._preset === "cron", t(language, "cron"), () => (this._preset = "cron"))}
                    </div>
                  </div>
                  <div class="fixed-fields">
                  ${this._preset === "every_n_days"
                    ? html`
                        <div class="row">
                          <div class="field">
                            <label>${t(language, "intervalDays", { n: this._interval })}</label>
                            <input
                              class="field-interval"
                              type="number"
                              min="1"
                              .value=${String(this._interval)}
                              @input=${(event: Event) => (this._interval = Number((event.target as HTMLInputElement).value))}
                            />
                          </div>
                          <div class="field">
                            <label>${t(language, "startDate")}</label>
                            <input
                              type="date"
                              .value=${this._startDate}
                              @change=${(event: Event) => (this._startDate = (event.target as HTMLInputElement).value)}
                            />
                          </div>
                        </div>
                      `
                    : nothing}
                  ${this._preset === "weekly"
                    ? html`
                        <div class="field">
                          <label>${t(language, "weekdaysLabel")}</label>
                          <div class="chips">
                            ${labels.map((label, index) =>
                              // ISO 星期编号：1=周一 … 7=周日，标签数组下标需 +1。
                              this._chip(this._weekdays.includes(index + 1), label, () =>
                                this._toggleWeekday(index + 1),
                              ),
                            )}
                          </div>
                        </div>
                        <div class="field">
                          <label>${t(language, "startDate")}</label>
                          <input
                            type="date"
                            .value=${this._startDate}
                            @change=${(event: Event) => (this._startDate = (event.target as HTMLInputElement).value)}
                          />
                        </div>
                      `
                    : nothing}
                  ${this._preset === "monthly"
                    ? html`
                        <div class="field">
                          <label>${t(language, "dayOfMonth")}</label>
                          <input
                            class="field-day"
                            type="number"
                            min="1"
                            max="31"
                            .value=${String(this._dayOfMonth)}
                            @input=${(event: Event) => (this._dayOfMonth = Number((event.target as HTMLInputElement).value))}
                          />
                        </div>
                      `
                    : nothing}
                  ${this._preset === "yearly"
                    ? html`
                        <div class="row">
                          <div class="field">
                            <label>${t(language, "monthLabel")}</label>
                            <input
                              type="number"
                              min="1"
                              max="12"
                              .value=${String(this._month)}
                              @input=${(event: Event) => (this._month = Number((event.target as HTMLInputElement).value))}
                            />
                          </div>
                          <div class="field">
                            <label>${t(language, "dayLabel")}</label>
                            <input
                              class="field-day"
                              type="number"
                              min="1"
                              max="31"
                              .value=${String(this._day)}
                              @input=${(event: Event) => (this._day = Number((event.target as HTMLInputElement).value))}
                            />
                          </div>
                        </div>
                      `
                    : nothing}
                  ${this._preset === "cron"
                    ? html`
                        <div class="field">
                          <label>${t(language, "cron")}</label>
                          <input
                            type="text"
                            .value=${this._cron}
                            @input=${(event: Event) => (this._cron = (event.target as HTMLInputElement).value)}
                          />
                          <div class="hint">0 0 1 * *</div>
                        </div>
                      `
                    : nothing}
                  </div>
                `}
            <div class="preview">
              ${this._nextDue
                ? t(language, "previewSchedule", { date: this._nextDue })
                : t(language, "previewPending")}
            </div>
            <div class="field">
              <label>${t(language, "dueDateLabel")}</label>
              <input
                type="date"
                .value=${this._dueDate}
                @change=${(event: Event) => (this._dueDate = (event.target as HTMLInputElement).value)}
              />
              <div class="hint">${t(language, "optionalDue")}</div>
            </div>
            <div class="field">
              <label>${t(language, "remindersLabel")}</label>
              <div class="checkbox">
                <input
                  type="checkbox"
                  .checked=${this._inherit}
                  @change=${(event: Event) => (this._inherit = (event.target as HTMLInputElement).checked)}
                />
                <span>${t(language, "inheritReminders")}</span>
              </div>
              ${this._inherit
                ? nothing
                : html`
                    <div class="field">
                      <label>${t(language, "beforeLabel")}</label>
                      <div class="tags">
                        ${this._beforeDays.map(
                          (days) => html`<span class="tag">
                            ${days}
                            <button type="button" @click=${() => this._removeReminder("before", days)}>×</button>
                          </span>`,
                        )}
                        <input
                          class="before-input"
                          type="text"
                          inputmode="numeric"
                          .value=${this._beforeDraft}
                          @input=${(event: Event) => (this._beforeDraft = (event.target as HTMLInputElement).value)}
                          @keydown=${(event: KeyboardEvent) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              this._addReminder("before");
                            }
                          }}
                        />
                      </div>
                    </div>
                    <div class="field">
                      <label>${t(language, "overdueLabel")}</label>
                      <div class="tags">
                        ${this._overdueDays.map(
                          (days) => html`<span class="tag">
                            ${days}
                            <button type="button" @click=${() => this._removeReminder("overdue", days)}>×</button>
                          </span>`,
                        )}
                        <input
                          class="overdue-input"
                          type="text"
                          inputmode="numeric"
                          .value=${this._overdueDraft}
                          @input=${(event: Event) => (this._overdueDraft = (event.target as HTMLInputElement).value)}
                          @keydown=${(event: KeyboardEvent) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              this._addReminder("overdue");
                            }
                          }}
                        />
                      </div>
                    </div>
                    <div class="hint">${t(language, "remindersHint")}</div>
                  `}
            </div>
          </div>
          <footer>
            <button @click=${this._close}>${t(language, "cancel")}</button>
            <button class="save" ?disabled=${this._busy} @click=${this._save}>${t(language, "save")}</button>
          </footer>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-chore-form-dialog": TaskFormDialog;
  }
}

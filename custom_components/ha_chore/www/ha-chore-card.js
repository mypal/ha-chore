const we = {
  title: "周期任务",
  all: "全部",
  overdue: "逾期",
  today: "今日",
  week: "7 天内",
  addTask: "新建任务",
  noTasks: "还没有任务，点击 + 创建",
  noMatches: "没有符合当前筛选的任务",
  complete: "完成",
  cancel: "取消",
  confirm: "确认完成",
  save: "保存",
  close: "关闭",
  daysLeft: "还有 {n} 天",
  dueToday: "今天到期",
  overdueDays: "逾期 {n} 天",
  nextDue: "下次到期",
  change: "更改",
  completedTitle: "完成「{name}」",
  previewNextDue: "完成后下次到期：{date}",
  previewPending: "完成后自动更新下次到期",
  statsCompleted: "已完成",
  statsOnTime: "按时率",
  statsAvgDeviation: "平均偏差",
  statsStreak: "连续按时",
  maxOverdue: "最长逾期",
  avgInterval: "平均间隔",
  lastCompleted: "最近完成",
  history: "最近完成",
  viewAll: "查看全部",
  edit: "编辑",
  delete: "删除",
  undo: "撤销",
  deleteTitle: "删除「{name}」？",
  deleteWarning: "该任务的完成历史与统计数据会一并删除，且无法恢复。",
  confirmDelete: "确认删除",
  nameLabel: "任务名称",
  iconLabel: "图标",
  categoryLabel: "分类",
  tagsLabel: "标签",
  recurrenceLabel: "周期",
  remindersLabel: "提醒",
  afterCompletion: "按完成时间循环",
  fixedDate: "固定日期",
  intervalDays: "每 {n} 天",
  lastCompletedLabel: "上次完成日期",
  dueDateLabel: "下次到期日",
  everyNDays: "每 N 天",
  weekly: "每周",
  monthly: "每月",
  yearly: "每年",
  cron: "高级 cron",
  inheritReminders: "使用全局默认提醒",
  beforeDays: "提前 {n} 天",
  overdueDaysLabel: "逾期 {n} 天",
  addReminder: "添加提醒",
  errorName: "任务名称不能为空",
  errorInterval: "周期天数必须大于 0",
  errorCron: "cron 必须是 5 段表达式",
  errorWeekday: "至少选择一个星期",
  errorYearly: "请填写合法的月份和日期",
  loading: "加载中…",
  retry: "重试",
  emptyHistory: "还没有完成记录",
  onTime: "准时",
  earlyDays: "提前 {n} 天",
  lateDays: "逾期 {n} 天",
  cardTitle: "周期任务",
  cardDescription: "记录与展示周期性任务",
  configTitle: "标题",
  configFilter: "默认筛选",
  configSummary: "显示摘要",
  configCompact: "紧凑模式",
  retroactive: "补录",
  dueAtCompletion: "原定 {date}",
  loadMore: "加载更多",
  historyCount: "共 {n} 条记录",
  createTitle: "新建任务",
  editTitle: "编辑任务",
  startDate: "起始日期",
  dayOfMonth: "每月几号",
  monthLabel: "月份",
  dayLabel: "日期",
  weekdaysLabel: "星期",
  tagsHint: "输入后按回车添加",
  beforeLabel: "提前提醒（天）",
  overdueLabel: "逾期提醒（天）",
  remindersHint: "输入天数后按回车添加；两组都留空表示不提醒",
  optionalDue: "可选，留空自动计算",
  invalidReminder: "提醒天数必须是大于等于 0 的整数",
  iconSuggesting: "正在推荐图标…",
  previewSchedule: "预计下次到期：{date}",
  completedToast: "任务已完成",
  deletedToast: "任务已删除",
  savedToast: "任务已保存",
  undoneToast: "已撤销最近一次完成"
}, Oe = {
  title: "Chores",
  all: "All",
  overdue: "Overdue",
  today: "Today",
  week: "Next 7 days",
  addTask: "New chore",
  noTasks: "No chores yet. Tap + to create one.",
  noMatches: "No chores match the current filter",
  complete: "Complete",
  cancel: "Cancel",
  confirm: "Complete",
  save: "Save",
  close: "Close",
  daysLeft: "{n} days left",
  dueToday: "Due today",
  overdueDays: "{n} days overdue",
  nextDue: "Next due",
  change: "Change",
  completedTitle: "Complete “{name}”",
  previewNextDue: "Next due after completion: {date}",
  previewPending: "Next due updates automatically after completion",
  statsCompleted: "Completed",
  statsOnTime: "On time",
  statsAvgDeviation: "Avg deviation",
  statsStreak: "Streak",
  maxOverdue: "Max overdue",
  avgInterval: "Avg interval",
  lastCompleted: "Last completed",
  history: "Recent completions",
  viewAll: "View all",
  edit: "Edit",
  delete: "Delete",
  undo: "Undo",
  deleteTitle: "Delete “{name}”?",
  deleteWarning: "Completion history and statistics will be deleted permanently.",
  confirmDelete: "Delete",
  nameLabel: "Name",
  iconLabel: "Icon",
  categoryLabel: "Category",
  tagsLabel: "Tags",
  recurrenceLabel: "Schedule",
  remindersLabel: "Reminders",
  afterCompletion: "After completion",
  fixedDate: "Fixed schedule",
  intervalDays: "Every {n} days",
  lastCompletedLabel: "Last completed",
  dueDateLabel: "Next due date",
  everyNDays: "Every N days",
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
  cron: "Advanced cron",
  inheritReminders: "Use global default reminders",
  beforeDays: "{n} days before",
  overdueDaysLabel: "{n} days overdue",
  addReminder: "Add reminder",
  errorName: "Name is required",
  errorInterval: "Interval must be greater than 0",
  errorCron: "Cron must have 5 fields",
  errorWeekday: "Select at least one weekday",
  errorYearly: "Enter a valid month and day",
  loading: "Loading…",
  retry: "Retry",
  emptyHistory: "No completions yet",
  onTime: "On time",
  earlyDays: "{n} days early",
  lateDays: "{n} days late",
  cardTitle: "Chores",
  cardDescription: "Track recurring chores",
  configTitle: "Title",
  configFilter: "Default filter",
  configSummary: "Show summary",
  configCompact: "Compact mode",
  retroactive: "Backfilled",
  dueAtCompletion: "Due {date}",
  loadMore: "Load more",
  historyCount: "{n} records",
  createTitle: "New chore",
  editTitle: "Edit chore",
  startDate: "Start date",
  dayOfMonth: "Day of month",
  monthLabel: "Month",
  dayLabel: "Day",
  weekdaysLabel: "Weekdays",
  tagsHint: "Press Enter to add",
  beforeLabel: "Remind before (days)",
  overdueLabel: "Remind when overdue (days)",
  remindersHint: "Press Enter to add a day; leave both empty for none",
  optionalDue: "Optional; calculated when empty",
  invalidReminder: "Reminder days must be integers greater than or equal to 0",
  iconSuggesting: "Suggesting icon…",
  previewSchedule: "Expected next due: {date}",
  completedToast: "Chore completed",
  deletedToast: "Chore deleted",
  savedToast: "Chore saved",
  undoneToast: "Latest completion undone"
}, Pe = { zh: we, en: Oe };
function ze(t) {
  return t?.toLowerCase().startsWith("zh") ? "zh" : "en";
}
function a(t, e, s = {}) {
  return (Pe[ze(t)][e] ?? we[e] ?? e).replace(
    /\{(\w+)\}/g,
    (o, n) => s[n] === void 0 ? `{${n}}` : String(s[n])
  );
}
function se(t, e) {
  return t < 0 ? a(e, "overdueDays", { n: -t }) : t === 0 ? a(e, "dueToday") : a(e, "daysLeft", { n: t });
}
function ce(t, e) {
  return t < 0 ? a(e, "earlyDays", { n: -t }) : t > 0 ? a(e, "lateDays", { n: t }) : a(e, "onTime");
}
class V {
  constructor(e) {
    this.hass = e;
  }
  subscribe(e) {
    return this.hass.connection.subscribeMessage(e, {
      type: "ha_chore/subscribe"
    });
  }
  create(e) {
    return this.hass.connection.sendMessagePromise({ type: "ha_chore/create", ...e });
  }
  update(e, s) {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/update",
      task_id: e,
      ...s
    });
  }
  remove(e) {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/delete",
      task_id: e
    });
  }
  complete(e, s) {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/complete",
      task_id: e,
      ...s ? { completed_at: s } : {}
    });
  }
  undoComplete(e) {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/undo_complete",
      task_id: e
    });
  }
  get(e, s = 0, i = 20) {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/get",
      task_id: e,
      history_offset: s,
      history_limit: i
    });
  }
  suggestIcon(e) {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/suggest_icon",
      name: e
    });
  }
  previewComplete(e, s) {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/preview_complete",
      task_id: e,
      completed_at: s
    });
  }
  previewSchedule(e, s) {
    return this.hass.connection.sendMessagePromise({
      type: "ha_chore/preview_schedule",
      recurrence: e,
      ...s ? { last_completed_at: s } : {}
    });
  }
}
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const J = globalThis, ie = J.ShadowRoot && (J.ShadyCSS === void 0 || J.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, re = Symbol(), he = /* @__PURE__ */ new WeakMap();
let De = class {
  constructor(e, s, i) {
    if (this._$cssResult$ = !0, i !== re) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = s;
  }
  get styleSheet() {
    let e = this.o;
    const s = this.t;
    if (ie && e === void 0) {
      const i = s !== void 0 && s.length === 1;
      i && (e = he.get(s)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && he.set(s, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const Le = (t) => new De(typeof t == "string" ? t : t + "", void 0, re), N = (t, ...e) => {
  const s = t.length === 1 ? t[0] : e.reduce((i, r, o) => i + ((n) => {
    if (n._$cssResult$ === !0) return n.cssText;
    if (typeof n == "number") return n;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + n + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + t[o + 1], t[0]);
  return new De(s, t, re);
}, Me = (t, e) => {
  if (ie) t.adoptedStyleSheets = e.map((s) => s instanceof CSSStyleSheet ? s : s.styleSheet);
  else for (const s of e) {
    const i = document.createElement("style"), r = J.litNonce;
    r !== void 0 && i.setAttribute("nonce", r), i.textContent = s.cssText, t.appendChild(i);
  }
}, pe = ie ? (t) => t : (t) => t instanceof CSSStyleSheet ? ((e) => {
  let s = "";
  for (const i of e.cssRules) s += i.cssText;
  return Le(s);
})(t) : t;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ie, defineProperty: Ne, getOwnPropertyDescriptor: Re, getOwnPropertyNames: He, getOwnPropertySymbols: Ue, getPrototypeOf: je } = Object, X = globalThis, ue = X.trustedTypes, Be = ue ? ue.emptyScript : "", We = X.reactiveElementPolyfillSupport, j = (t, e) => t, G = { toAttribute(t, e) {
  switch (e) {
    case Boolean:
      t = t ? Be : null;
      break;
    case Object:
    case Array:
      t = t == null ? t : JSON.stringify(t);
  }
  return t;
}, fromAttribute(t, e) {
  let s = t;
  switch (e) {
    case Boolean:
      s = t !== null;
      break;
    case Number:
      s = t === null ? null : Number(t);
      break;
    case Object:
    case Array:
      try {
        s = JSON.parse(t);
      } catch {
        s = null;
      }
  }
  return s;
} }, oe = (t, e) => !Ie(t, e), _e = { attribute: !0, type: String, converter: G, reflect: !1, useDefault: !1, hasChanged: oe };
Symbol.metadata ??= Symbol("metadata"), X.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let L = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, s = _e) {
    if (s.state && (s.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((s = Object.create(s)).wrapped = !0), this.elementProperties.set(e, s), !s.noAccessor) {
      const i = Symbol(), r = this.getPropertyDescriptor(e, i, s);
      r !== void 0 && Ne(this.prototype, e, r);
    }
  }
  static getPropertyDescriptor(e, s, i) {
    const { get: r, set: o } = Re(this.prototype, e) ?? { get() {
      return this[s];
    }, set(n) {
      this[s] = n;
    } };
    return { get: r, set(n) {
      const p = r?.call(this);
      o?.call(this, n), this.requestUpdate(e, p, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? _e;
  }
  static _$Ei() {
    if (this.hasOwnProperty(j("elementProperties"))) return;
    const e = je(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(j("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(j("properties"))) {
      const s = this.properties, i = [...He(s), ...Ue(s)];
      for (const r of i) this.createProperty(r, s[r]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const s = litPropertyMetadata.get(e);
      if (s !== void 0) for (const [i, r] of s) this.elementProperties.set(i, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [s, i] of this.elementProperties) {
      const r = this._$Eu(s, i);
      r !== void 0 && this._$Eh.set(r, s);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const s = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const r of i) s.unshift(pe(r));
    } else e !== void 0 && s.push(pe(e));
    return s;
  }
  static _$Eu(e, s) {
    const i = s.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
  }
  addController(e) {
    (this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
  }
  removeController(e) {
    this._$EO?.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), s = this.constructor.elementProperties;
    for (const i of s.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Me(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((e) => e.hostDisconnected?.());
  }
  attributeChangedCallback(e, s, i) {
    this._$AK(e, i);
  }
  _$ET(e, s) {
    const i = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, i);
    if (r !== void 0 && i.reflect === !0) {
      const o = (i.converter?.toAttribute !== void 0 ? i.converter : G).toAttribute(s, i.type);
      this._$Em = e, o == null ? this.removeAttribute(r) : this.setAttribute(r, o), this._$Em = null;
    }
  }
  _$AK(e, s) {
    const i = this.constructor, r = i._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const o = i.getPropertyOptions(r), n = typeof o.converter == "function" ? { fromAttribute: o.converter } : o.converter?.fromAttribute !== void 0 ? o.converter : G;
      this._$Em = r;
      const p = n.fromAttribute(s, o.type);
      this[r] = p ?? this._$Ej?.get(r) ?? p, this._$Em = null;
    }
  }
  requestUpdate(e, s, i, r = !1, o) {
    if (e !== void 0) {
      const n = this.constructor;
      if (r === !1 && (o = this[e]), i ??= n.getPropertyOptions(e), !((i.hasChanged ?? oe)(o, s) || i.useDefault && i.reflect && o === this._$Ej?.get(e) && !this.hasAttribute(n._$Eu(e, i)))) return;
      this.C(e, s, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, s, { useDefault: i, reflect: r, wrapped: o }, n) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, n ?? s ?? this[e]), o !== !0 || n !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (s = void 0), this._$AL.set(e, s)), r === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (s) {
      Promise.reject(s);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (const [r, o] of this._$Ep) this[r] = o;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [r, o] of i) {
        const { wrapped: n } = o, p = this[r];
        n !== !0 || this._$AL.has(r) || p === void 0 || this.C(r, void 0, o, p);
      }
    }
    let e = !1;
    const s = this._$AL;
    try {
      e = this.shouldUpdate(s), e ? (this.willUpdate(s), this._$EO?.forEach((i) => i.hostUpdate?.()), this.update(s)) : this._$EM();
    } catch (i) {
      throw e = !1, this._$EM(), i;
    }
    e && this._$AE(s);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    this._$EO?.forEach((s) => s.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq &&= this._$Eq.forEach((s) => this._$ET(s, this[s])), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
L.elementStyles = [], L.shadowRootOptions = { mode: "open" }, L[j("elementProperties")] = /* @__PURE__ */ new Map(), L[j("finalized")] = /* @__PURE__ */ new Map(), We?.({ ReactiveElement: L }), (X.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ae = globalThis, fe = (t) => t, Q = ae.trustedTypes, ye = Q ? Q.createPolicy("lit-html", { createHTML: (t) => t }) : void 0, Ce = "$lit$", T = `lit$${Math.random().toFixed(9).slice(2)}$`, Ae = "?" + T, qe = `<${Ae}>`, z = document, B = () => z.createComment(""), W = (t) => t === null || typeof t != "object" && typeof t != "function", ne = Array.isArray, Fe = (t) => ne(t) || typeof t?.[Symbol.iterator] == "function", te = `[ 	
\f\r]`, U = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ve = /-->/g, ge = />/g, O = RegExp(`>|${te}(?:([^\\s"'>=/]+)(${te}*=${te}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), me = /'/g, be = /"/g, Te = /^(?:script|style|textarea|title)$/i, Ve = (t) => (e, ...s) => ({ _$litType$: t, strings: e, values: s }), d = Ve(1), M = Symbol.for("lit-noChange"), c = Symbol.for("lit-nothing"), $e = /* @__PURE__ */ new WeakMap(), P = z.createTreeWalker(z, 129);
function Ee(t, e) {
  if (!ne(t) || !t.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ye !== void 0 ? ye.createHTML(e) : e;
}
const Ke = (t, e) => {
  const s = t.length - 1, i = [];
  let r, o = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", n = U;
  for (let p = 0; p < s; p++) {
    const h = t[p];
    let f, g, y = -1, D = 0;
    for (; D < h.length && (n.lastIndex = D, g = n.exec(h), g !== null); ) D = n.lastIndex, n === U ? g[1] === "!--" ? n = ve : g[1] !== void 0 ? n = ge : g[2] !== void 0 ? (Te.test(g[2]) && (r = RegExp("</" + g[2], "g")), n = O) : g[3] !== void 0 && (n = O) : n === O ? g[0] === ">" ? (n = r ?? U, y = -1) : g[1] === void 0 ? y = -2 : (y = n.lastIndex - g[2].length, f = g[1], n = g[3] === void 0 ? O : g[3] === '"' ? be : me) : n === be || n === me ? n = O : n === ve || n === ge ? n = U : (n = O, r = void 0);
    const A = n === O && t[p + 1].startsWith("/>") ? " " : "";
    o += n === U ? h + qe : y >= 0 ? (i.push(f), h.slice(0, y) + Ce + h.slice(y) + T + A) : h + T + (y === -2 ? p : A);
  }
  return [Ee(t, o + (t[s] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class q {
  constructor({ strings: e, _$litType$: s }, i) {
    let r;
    this.parts = [];
    let o = 0, n = 0;
    const p = e.length - 1, h = this.parts, [f, g] = Ke(e, s);
    if (this.el = q.createElement(f, i), P.currentNode = this.el.content, s === 2 || s === 3) {
      const y = this.el.content.firstChild;
      y.replaceWith(...y.childNodes);
    }
    for (; (r = P.nextNode()) !== null && h.length < p; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const y of r.getAttributeNames()) if (y.endsWith(Ce)) {
          const D = g[n++], A = r.getAttribute(y).split(T), Y = /([.?@])?(.*)/.exec(D);
          h.push({ type: 1, index: o, name: Y[2], strings: A, ctor: Y[1] === "." ? Ze : Y[1] === "?" ? Je : Y[1] === "@" ? Ge : ee }), r.removeAttribute(y);
        } else y.startsWith(T) && (h.push({ type: 6, index: o }), r.removeAttribute(y));
        if (Te.test(r.tagName)) {
          const y = r.textContent.split(T), D = y.length - 1;
          if (D > 0) {
            r.textContent = Q ? Q.emptyScript : "";
            for (let A = 0; A < D; A++) r.append(y[A], B()), P.nextNode(), h.push({ type: 2, index: ++o });
            r.append(y[D], B());
          }
        }
      } else if (r.nodeType === 8) if (r.data === Ae) h.push({ type: 2, index: o });
      else {
        let y = -1;
        for (; (y = r.data.indexOf(T, y + 1)) !== -1; ) h.push({ type: 7, index: o }), y += T.length - 1;
      }
      o++;
    }
  }
  static createElement(e, s) {
    const i = z.createElement("template");
    return i.innerHTML = e, i;
  }
}
function I(t, e, s = t, i) {
  if (e === M) return e;
  let r = i !== void 0 ? s._$Co?.[i] : s._$Cl;
  const o = W(e) ? void 0 : e._$litDirective$;
  return r?.constructor !== o && (r?._$AO?.(!1), o === void 0 ? r = void 0 : (r = new o(t), r._$AT(t, s, i)), i !== void 0 ? (s._$Co ??= [])[i] = r : s._$Cl = r), r !== void 0 && (e = I(t, r._$AS(t, e.values), r, i)), e;
}
class Ye {
  constructor(e, s) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = s;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: s }, parts: i } = this._$AD, r = (e?.creationScope ?? z).importNode(s, !0);
    P.currentNode = r;
    let o = P.nextNode(), n = 0, p = 0, h = i[0];
    for (; h !== void 0; ) {
      if (n === h.index) {
        let f;
        h.type === 2 ? f = new K(o, o.nextSibling, this, e) : h.type === 1 ? f = new h.ctor(o, h.name, h.strings, this, e) : h.type === 6 && (f = new Qe(o, this, e)), this._$AV.push(f), h = i[++p];
      }
      n !== h?.index && (o = P.nextNode(), n++);
    }
    return P.currentNode = z, r;
  }
  p(e) {
    let s = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, s), s += i.strings.length - 2) : i._$AI(e[s])), s++;
  }
}
class K {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, s, i, r) {
    this.type = 2, this._$AH = c, this._$AN = void 0, this._$AA = e, this._$AB = s, this._$AM = i, this.options = r, this._$Cv = r?.isConnected ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const s = this._$AM;
    return s !== void 0 && e?.nodeType === 11 && (e = s.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, s = this) {
    e = I(this, e, s), W(e) ? e === c || e == null || e === "" ? (this._$AH !== c && this._$AR(), this._$AH = c) : e !== this._$AH && e !== M && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Fe(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== c && W(this._$AH) ? this._$AA.nextSibling.data = e : this.T(z.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: s, _$litType$: i } = e, r = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = q.createElement(Ee(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === r) this._$AH.p(s);
    else {
      const o = new Ye(r, this), n = o.u(this.options);
      o.p(s), this.T(n), this._$AH = o;
    }
  }
  _$AC(e) {
    let s = $e.get(e.strings);
    return s === void 0 && $e.set(e.strings, s = new q(e)), s;
  }
  k(e) {
    ne(this._$AH) || (this._$AH = [], this._$AR());
    const s = this._$AH;
    let i, r = 0;
    for (const o of e) r === s.length ? s.push(i = new K(this.O(B()), this.O(B()), this, this.options)) : i = s[r], i._$AI(o), r++;
    r < s.length && (this._$AR(i && i._$AB.nextSibling, r), s.length = r);
  }
  _$AR(e = this._$AA.nextSibling, s) {
    for (this._$AP?.(!1, !0, s); e !== this._$AB; ) {
      const i = fe(e).nextSibling;
      fe(e).remove(), e = i;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class ee {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, s, i, r, o) {
    this.type = 1, this._$AH = c, this._$AN = void 0, this.element = e, this.name = s, this._$AM = r, this.options = o, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = c;
  }
  _$AI(e, s = this, i, r) {
    const o = this.strings;
    let n = !1;
    if (o === void 0) e = I(this, e, s, 0), n = !W(e) || e !== this._$AH && e !== M, n && (this._$AH = e);
    else {
      const p = e;
      let h, f;
      for (e = o[0], h = 0; h < o.length - 1; h++) f = I(this, p[i + h], s, h), f === M && (f = this._$AH[h]), n ||= !W(f) || f !== this._$AH[h], f === c ? e = c : e !== c && (e += (f ?? "") + o[h + 1]), this._$AH[h] = f;
    }
    n && !r && this.j(e);
  }
  j(e) {
    e === c ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Ze extends ee {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === c ? void 0 : e;
  }
}
class Je extends ee {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== c);
  }
}
class Ge extends ee {
  constructor(e, s, i, r, o) {
    super(e, s, i, r, o), this.type = 5;
  }
  _$AI(e, s = this) {
    if ((e = I(this, e, s, 0) ?? c) === M) return;
    const i = this._$AH, r = e === c && i !== c || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, o = e !== c && (i === c || r);
    r && this.element.removeEventListener(this.name, this, i), o && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Qe {
  constructor(e, s, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = s, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    I(this, e);
  }
}
const Xe = ae.litHtmlPolyfillSupport;
Xe?.(q, K), (ae.litHtmlVersions ??= []).push("3.3.3");
const et = (t, e, s) => {
  const i = s?.renderBefore ?? e;
  let r = i._$litPart$;
  if (r === void 0) {
    const o = s?.renderBefore ?? null;
    i._$litPart$ = r = new K(e.insertBefore(B(), o), o, void 0, s ?? {});
  }
  return r._$AI(t), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const le = globalThis;
class k extends L {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const s = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = et(s, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return M;
  }
}
k._$litElement$ = !0, k.finalized = !0, le.litElementHydrateSupport?.({ LitElement: k });
const tt = le.litElementPolyfillSupport;
tt?.({ LitElement: k });
(le.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const R = (t) => (e, s) => {
  s !== void 0 ? s.addInitializer(() => {
    customElements.define(t, e);
  }) : customElements.define(t, e);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const st = { attribute: !0, type: String, converter: G, reflect: !1, hasChanged: oe }, it = (t = st, e, s) => {
  const { kind: i, metadata: r } = s;
  let o = globalThis.litPropertyMetadata.get(r);
  if (o === void 0 && globalThis.litPropertyMetadata.set(r, o = /* @__PURE__ */ new Map()), i === "setter" && ((t = Object.create(t)).wrapped = !0), o.set(s.name, t), i === "accessor") {
    const { name: n } = s;
    return { set(p) {
      const h = e.get.call(this);
      e.set.call(this, p), this.requestUpdate(n, h, t, !0, p);
    }, init(p) {
      return p !== void 0 && this.C(n, void 0, t, p), p;
    } };
  }
  if (i === "setter") {
    const { name: n } = s;
    return function(p) {
      const h = this[n];
      e.call(this, p), this.requestUpdate(n, h, t, !0, p);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function v(t) {
  return (e, s) => typeof s == "object" ? it(t, e, s) : ((i, r, o) => {
    const n = r.hasOwnProperty(o);
    return r.constructor.createProperty(o, i), n ? Object.getOwnPropertyDescriptor(r, o) : void 0;
  })(t, e, s);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function l(t) {
  return v({ ...t, state: !0, attribute: !1 });
}
function rt(t) {
  const e = new Map(t.map((s, i) => [s.task_id, i]));
  return [...t].sort((s, i) => {
    const r = s.days_until_due < 0, o = i.days_until_due < 0;
    if (r !== o) return r ? -1 : 1;
    const n = s.days_until_due - i.days_until_due;
    return n !== 0 ? n : (e.get(s.task_id) ?? 0) - (e.get(i.task_id) ?? 0);
  });
}
function ot(t, e, s) {
  return t.filter((i) => {
    if (s?.type === "category" && i.category !== s.value || s?.type === "tag" && !i.tags.includes(s.value)) return !1;
    switch (e) {
      case "overdue":
        return i.days_until_due < 0;
      case "today":
        return i.days_until_due === 0;
      case "week":
        return i.days_until_due >= 0 && i.days_until_due <= 6;
      default:
        return !0;
    }
  });
}
function Se(t) {
  return {
    overdue: t.filter((e) => e.days_until_due < 0).length,
    today: t.filter((e) => e.days_until_due === 0).length,
    week: t.filter(
      (e) => e.days_until_due >= 0 && e.days_until_due <= 6
    ).length
  };
}
function at(t) {
  const e = /* @__PURE__ */ new Set(), s = [];
  for (const i of t) {
    i.category && !e.has(`category:${i.category}`) && (e.add(`category:${i.category}`), s.push({ type: "category", value: i.category }));
    for (const r of i.tags)
      e.has(`tag:${r}`) || (e.add(`tag:${r}`), s.push({ type: "tag", value: r }));
  }
  return s;
}
function nt(t, e) {
  const s = Se(t);
  return s.overdue > 0 ? `${a(e, "overdue")} ${s.overdue} · ${a(e, "today")} ${s.today}` : `${a(e, "today")} ${s.today} · ${a(e, "week")} ${s.week}`;
}
var lt = Object.defineProperty, dt = Object.getOwnPropertyDescriptor, de = (t, e, s, i) => {
  for (var r = i > 1 ? void 0 : i ? dt(e, s) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (r = (i ? n(e, s, r) : n(r)) || r);
  return i && r && lt(e, s, r), r;
};
let F = class extends k {
  constructor() {
    super(...arguments), this._config = {};
  }
  // 复制调用方配置，避免外部对象后续修改串扰编辑器状态。
  setConfig(t) {
    this._config = { ...t };
  }
  _update(t) {
    this._config = { ...this._config, ...t }, this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this._config },
        bubbles: !0,
        composed: !0
      })
    );
  }
  render() {
    const t = this.hass?.language;
    return d`
      <div class="field">
        <label>${a(t, "configTitle")}</label>
        <input
          class="field-title"
          type="text"
          .value=${this._config.title ?? ""}
          @input=${(e) => this._update({ title: e.target.value })}
        />
      </div>
      <div class="field">
        <label>${a(t, "configFilter")}</label>
        <select
          class="field-filter"
          .value=${this._config.default_filter ?? "all"}
          @change=${(e) => this._update({ default_filter: e.target.value })}
        >
          <option value="all">${a(t, "all")}</option>
          <option value="overdue">${a(t, "overdue")}</option>
          <option value="today">${a(t, "today")}</option>
          <option value="week">${a(t, "week")}</option>
        </select>
      </div>
      <div class="field checkbox">
        <input
          type="checkbox"
          .checked=${this._config.show_summary !== !1}
          @change=${(e) => this._update({ show_summary: e.target.checked })}
        />
        <span>${a(t, "configSummary")}</span>
      </div>
      <div class="field checkbox">
        <input
          type="checkbox"
          .checked=${this._config.compact === !0}
          @change=${(e) => this._update({ compact: e.target.checked })}
        />
        <span>${a(t, "configCompact")}</span>
      </div>
    `;
  }
};
F.styles = N`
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
de([
  v({ attribute: !1 })
], F.prototype, "hass", 2);
de([
  l()
], F.prototype, "_config", 2);
F = de([
  R("ha-chore-card-editor")
], F);
function E(t = /* @__PURE__ */ new Date()) {
  return new Date(t.getTime() - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
}
function ct(t) {
  return t === null || Number.isNaN(t) ? "—" : `${Math.round(t * 100)}%`;
}
var ht = Object.defineProperty, pt = Object.getOwnPropertyDescriptor, C = (t, e, s, i) => {
  for (var r = i > 1 ? void 0 : i ? pt(e, s) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (r = (i ? n(e, s, r) : n(r)) || r);
  return i && r && ht(e, s, r), r;
};
let x = class extends k {
  constructor() {
    super(...arguments), this.open = !1, this._date = E(), this._showDate = !1, this._nextDue = "", this._busy = !1, this._error = "";
  }
  updated(t) {
    t.has("open") && this.open && (this._date = E(), this._showDate = !1, this._nextDue = "", this._error = "", this._busy = !1, this._preview());
  }
  _apiInstance() {
    return !this._api && this.hass && (this._api = new V(this.hass)), this._api;
  }
  // 预取完成后下次到期日；失败时留空，由模板展示兜底文案。
  // 记录请求时的日期，晚到的旧响应不得覆盖当前日期的预览。
  async _preview() {
    if (!this.task) return;
    const t = this._date;
    try {
      const e = await this._apiInstance().previewComplete(this.task.task_id, t);
      this.open && t === this._date && (this._nextDue = e.next_due);
    } catch {
      this.open && t === this._date && (this._nextDue = "");
    }
  }
  async _confirm() {
    if (!(!this.task || this._busy)) {
      this._busy = !0, this._error = "";
      try {
        const t = await this._apiInstance().complete(this.task.task_id, this._date);
        if (this._busy = !1, !this.open) return;
        this.dispatchEvent(new CustomEvent("completed", { detail: { task: t.task } })), this._close();
      } catch (t) {
        this._error = String(t);
      } finally {
        this._busy = !1;
      }
    }
  }
  _close() {
    this._busy || this.dispatchEvent(new CustomEvent("closed"));
  }
  async _onDateChanged(t) {
    this._date = t.target.value, await this._preview();
  }
  render() {
    if (!this.open || !this.task) return c;
    const t = this.hass?.language;
    return d`
      <div class="overlay" @click=${(e) => e.target === e.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          <header>
            <span>${a(t, "completedTitle", { name: this.task.name })}</span>
            <button aria-label=${a(t, "close")} @click=${this._close}>✕</button>
          </header>
          <div class="body">
            <div class="task">
              <div class="icon"><ha-icon .icon=${this.task.icon}></ha-icon></div>
              <div>
                <div class="name">${this.task.name}</div>
                <div class="status ${this.task.days_until_due < 0 ? "overdue" : ""}">
                  ${se(this.task.days_until_due, t)}
                </div>
              </div>
            </div>
            <div class="date-row">
              <span>${a(t, "lastCompletedLabel")}</span>
              <span class="grow">${this._date}</span>
              <button @click=${() => this._showDate = !this._showDate}>
                ${a(t, "change")}
              </button>
            </div>
            ${this._showDate ? d`<input type="date" max=${E()} .value=${this._date} @change=${this._onDateChanged} />` : c}
            <div class="preview">
              ${this._nextDue ? a(t, "previewNextDue", { date: this._nextDue }) : a(t, "previewPending")}
            </div>
            ${this._error ? d`<div class="error">${this._error}</div>` : c}
          </div>
          <footer>
            <button @click=${this._close}>${a(t, "cancel")}</button>
            <button class="confirm" ?disabled=${this._busy} @click=${this._confirm}>
              ${a(t, "confirm")}
            </button>
          </footer>
        </div>
      </div>
    `;
  }
};
x.styles = N`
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
C([
  v({ type: Boolean })
], x.prototype, "open", 2);
C([
  v({ attribute: !1 })
], x.prototype, "task", 2);
C([
  v({ attribute: !1 })
], x.prototype, "hass", 2);
C([
  l()
], x.prototype, "_date", 2);
C([
  l()
], x.prototype, "_showDate", 2);
C([
  l()
], x.prototype, "_nextDue", 2);
C([
  l()
], x.prototype, "_busy", 2);
C([
  l()
], x.prototype, "_error", 2);
x = C([
  R("ha-chore-complete-dialog")
], x);
var ut = Object.defineProperty, _t = Object.getOwnPropertyDescriptor, H = (t, e, s, i) => {
  for (var r = i > 1 ? void 0 : i ? _t(e, s) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (r = (i ? n(e, s, r) : n(r)) || r);
  return i && r && ut(e, s, r), r;
};
let S = class extends k {
  constructor() {
    super(...arguments), this.open = !1, this._busy = !1, this._error = "";
  }
  updated(t) {
    t.has("open") && this.open && (this._busy = !1, this._error = "");
  }
  _apiInstance() {
    return !this._api && this.hass && (this._api = new V(this.hass)), this._api;
  }
  async _confirm() {
    if (!(!this.task || this._busy)) {
      this._busy = !0, this._error = "";
      try {
        if (await this._apiInstance().remove(this.task.task_id), this._busy = !1, !this.open) return;
        this.dispatchEvent(new CustomEvent("deleted", { detail: { task: this.task } })), this._close();
      } catch (t) {
        this._error = String(t);
      } finally {
        this._busy = !1;
      }
    }
  }
  _close() {
    this._busy || this.dispatchEvent(new CustomEvent("closed"));
  }
  render() {
    if (!this.open || !this.task) return c;
    const t = this.hass?.language;
    return d`
      <div class="overlay" @click=${(e) => e.target === e.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          <header>${a(t, "deleteTitle", { name: this.task.name })}</header>
          <div class="warning">${a(t, "deleteWarning")}</div>
          ${this._error ? d`<div class="error">${this._error}</div>` : c}
          <footer>
            <button @click=${this._close}>${a(t, "cancel")}</button>
            <button class="danger" ?disabled=${this._busy} @click=${this._confirm}>
              ${a(t, "confirmDelete")}
            </button>
          </footer>
        </div>
      </div>
    `;
  }
};
S.styles = N`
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
H([
  v({ type: Boolean })
], S.prototype, "open", 2);
H([
  v({ attribute: !1 })
], S.prototype, "task", 2);
H([
  v({ attribute: !1 })
], S.prototype, "hass", 2);
H([
  l()
], S.prototype, "_busy", 2);
H([
  l()
], S.prototype, "_error", 2);
S = H([
  R("ha-chore-delete-dialog")
], S);
var ft = Object.defineProperty, yt = Object.getOwnPropertyDescriptor, w = (t, e, s, i) => {
  for (var r = i > 1 ? void 0 : i ? yt(e, s) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (r = (i ? n(e, s, r) : n(r)) || r);
  return i && r && ft(e, s, r), r;
};
const Z = 5, xe = 20;
let $ = class extends k {
  constructor() {
    super(...arguments), this.open = !1, this._loading = !1, this._loadingMore = !1, this._error = "", this._busy = !1, this._req = 0;
  }
  // 在渲染前决定是否触发加载：避免在 updated() 中写 state 造成额外更新周期。
  // hass 晚于 open/taskId 赋值时，等 hass 就绪后再加载。
  // 版本标记变化时重新拉取（offset 0），加载期间保留旧数据避免闪空。
  willUpdate() {
    if (!this.open) {
      this._req++, this._loadedTaskId = void 0, this._loadedVersion = void 0, this._loadingMore = !1;
      return;
    }
    !this.hass || !this.taskId || this._loadedTaskId === this.taskId && this._loadedVersion === this.version || (this._loadedTaskId !== this.taskId && (this._detail = void 0), this._loadedTaskId = this.taskId, this._loadedVersion = this.version, this._error = "", this._load(0, !1, Z));
  }
  // hass 引用变化时重建 API 实例，避免继续使用旧的连接。
  _apiInstance() {
    if (this.hass)
      return (!this._api || this._apiHass !== this.hass) && (this._api = new V(this.hass), this._apiHass = this.hass), this._api;
  }
  async _load(t, e, s = xe) {
    if (!this.taskId || e && this._loadingMore) return;
    const i = this._apiInstance();
    if (!i) return;
    const r = this.taskId, o = ++this._req;
    e ? this._loadingMore = !0 : (this._loading = !0, this._loadingMore = !1), this._error = "";
    try {
      const n = await i.get(r, t, s);
      if (o !== this._req) return;
      if (e && this._detail) {
        const p = [...this._detail.history], h = new Set(p.map((f) => f.id));
        for (const f of n.history)
          h.has(f.id) || (h.add(f.id), p.push(f));
        this._detail = { ...n, history: p };
      } else
        this._detail = n;
    } catch (n) {
      if (o !== this._req) return;
      this._error = String(n);
    } finally {
      o === this._req && (e ? this._loadingMore = !1 : this._loading = !1);
    }
  }
  async _undo() {
    if (!this.taskId || this._busy) return;
    const t = this._apiInstance();
    if (t) {
      this._busy = !0, this._error = "";
      try {
        await t.undoComplete(this.taskId), this.dispatchEvent(new CustomEvent("changed")), await this._load(0, !1, Z);
      } catch (e) {
        this._error = String(e);
      } finally {
        this._busy = !1;
      }
    }
  }
  _close() {
    this.dispatchEvent(new CustomEvent("closed"));
  }
  _retry() {
    this._load(0, !1, Z);
  }
  _emitEdit() {
    this._detail && this._detail.task.task_id === this.taskId && this.dispatchEvent(new CustomEvent("edit", { detail: { task: this._detail.task } }));
  }
  _emitDelete() {
    this._detail && this._detail.task.task_id === this.taskId && this.dispatchEvent(new CustomEvent("delete", { detail: { task: this._detail.task } }));
  }
  _metric(t, e) {
    return d`<div class="metric"><span class="value">${t}</span><span class="label">${e}</span></div>`;
  }
  render() {
    if (!this.open) return c;
    const t = this.hass?.language, e = this._detail;
    return d`
      <div class="overlay" @click=${(s) => s.target === s.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          ${e ? d`
                <header>
                  <div class="icon"><ha-icon .icon=${e.task.icon}></ha-icon></div>
                  <div>
                    <div class="name">${e.task.name}</div>
                    <div class="meta">${e.task.category ? `${e.task.category} · ${e.task.recurrence_summary}` : e.task.recurrence_summary}</div>
                  </div>
                  <button aria-label=${a(t, "close")} @click=${this._close}>✕</button>
                </header>
                <div class="content">
                  <div class="next">
                    <span>${a(t, "nextDue")} · ${e.task.due_date}</span>
                    <strong>${se(e.task.days_until_due, t)}</strong>
                  </div>
                  <div class="metrics">
                    ${this._metric(String(e.stats.total), a(t, "statsCompleted"))}
                    ${this._metric(ct(e.stats.on_time_rate), a(t, "statsOnTime"))}
                    ${this._metric(
      e.stats.avg_deviation === null ? "—" : ce(e.stats.avg_deviation, t),
      a(t, "statsAvgDeviation")
    )}
                    ${this._metric(String(e.stats.current_streak), a(t, "statsStreak"))}
                  </div>
                  <div class="secondary">
                    <span>${a(t, "maxOverdue")} <strong>${e.stats.max_overdue === null ? "—" : e.stats.max_overdue}</strong></span>
                    <span>${a(t, "avgInterval")} <strong>${e.stats.avg_interval === null ? "—" : e.stats.avg_interval}</strong></span>
                    <span>${a(t, "lastCompleted")} <strong>${e.stats.last_completed_at ?? "—"}</strong></span>
                  </div>
                  <div class="section-title">
                    <span>${a(t, "history")}</span>
                    <span>${a(t, "historyCount", { n: e.history_total })}</span>
                  </div>
                  ${e.history.length === 0 ? d`<div class="empty">${a(t, "emptyHistory")}</div>` : d`<ol class="timeline">
                        ${e.history.map(
      (s, i) => d`
                            <li>
                              <span class="dot ${s.deviation_days > 0 ? "late" : ""}"></span>
                              <div class="history-main">
                                <span class="date">${s.completed_at}</span>
                                <span class="deviation">${ce(s.deviation_days, t)}</span>
                                <span class="due">${a(t, "dueAtCompletion", { date: s.due_date_at_completion })}</span>
                              </div>
                              ${s.retroactive ? d`<span class="badge">${a(t, "retroactive")}</span>` : c}
                              ${i === 0 ? d`<button class="undo" ?disabled=${this._busy} @click=${this._undo}>
                                    ${a(t, "undo")}
                                  </button>` : c}
                            </li>
                          `
    )}
                      </ol>`}
                  ${e.history.length < e.history_total ? d`<button class="load-more" ?disabled=${this._loadingMore} @click=${() => this._load(e.history.length, !0, xe)}>
                        ${e.history.length <= Z ? a(t, "viewAll") : a(t, "loadMore")}
                      </button>` : c}
                  ${this._error ? d`<div class="error">${this._error}</div>` : c}
                </div>
                <footer>
                  <button @click=${this._emitEdit}>${a(t, "edit")}</button>
                  <button class="danger" @click=${this._emitDelete}>${a(t, "delete")}</button>
                </footer>
              ` : d`
                <div class="content" style="padding-top:16px">
                  ${this._loading ? d`<div class="empty">${a(t, "loading")}</div>` : c}
                  ${this._error ? d`<div class="error">${this._error}</div>` : c}
                  ${this._loading ? c : d`<button class="load-more retry" @click=${this._retry}>
                        ${a(t, "retry")}
                      </button>`}
                </div>
                <footer><button @click=${this._close}>${a(t, "close")}</button></footer>
              `}
        </div>
      </div>
    `;
  }
};
$.styles = N`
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
w([
  v({ type: Boolean })
], $.prototype, "open", 2);
w([
  v({ attribute: !1 })
], $.prototype, "taskId", 2);
w([
  v({ attribute: !1 })
], $.prototype, "version", 2);
w([
  v({ attribute: !1 })
], $.prototype, "hass", 2);
w([
  l()
], $.prototype, "_detail", 2);
w([
  l()
], $.prototype, "_loading", 2);
w([
  l()
], $.prototype, "_loadingMore", 2);
w([
  l()
], $.prototype, "_error", 2);
w([
  l()
], $.prototype, "_busy", 2);
$ = w([
  R("ha-chore-detail-dialog")
], $);
var vt = Object.defineProperty, gt = Object.getOwnPropertyDescriptor, _ = (t, e, s, i) => {
  for (var r = i > 1 ? void 0 : i ? gt(e, s) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (r = (i ? n(e, s, r) : n(r)) || r);
  return i && r && vt(e, s, r), r;
};
const mt = ["一", "二", "三", "四", "五", "六", "日"], bt = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function $t(t) {
  return t?.toLowerCase().startsWith("zh") ? mt : bt;
}
let u = class extends k {
  constructor() {
    super(...arguments), this.open = !1, this._name = "", this._icon = "mdi:calendar-check", this._category = "", this._tagList = [], this._tagDraft = "", this._type = "after_completion", this._preset = "monthly", this._interval = 7, this._startDate = E(), this._weekdays = [1], this._dayOfMonth = 1, this._month = 1, this._day = 1, this._cron = "0 0 1 * *", this._lastCompleted = "", this._dueDate = "", this._initialDueDate = "", this._inherit = !0, this._beforeDays = [], this._beforeDraft = "", this._overdueDays = [], this._overdueDraft = "", this._error = "", this._busy = !1, this._iconTouched = !1, this._suggesting = !1, this._nextDue = "", this._previewKey = "";
  }
  updated(t) {
    if (this.open && (t.has("open") || t.has("task")) && this._reset(), this.open) {
      const e = this._draftKey();
      e !== this._previewKey && (this._previewKey = e, this._refreshPreview(e));
    }
  }
  _reset() {
    const t = this.task;
    if (this._error = "", this._busy = !1, this._suggesting = !1, this._iconTouched = !!t, this._type = "after_completion", this._preset = "monthly", this._interval = 7, this._startDate = E(), this._weekdays = [1], this._dayOfMonth = 1, this._month = 1, this._day = 1, this._cron = "0 0 1 * *", this._inherit = !0, this._beforeDays = [], this._beforeDraft = "", this._overdueDays = [], this._overdueDraft = "", this._dueDate = "", this._initialDueDate = "", this._lastCompleted = "", this._nextDue = "", this._previewKey = "", this._name = "", this._icon = "mdi:calendar-check", this._category = "", this._tagList = [], this._tagDraft = "", !t) {
      this._lastCompleted = E();
      return;
    }
    this._name = t.name, this._icon = t.icon, this._category = t.category ?? "", this._tagList = [...t.tags], this._dueDate = t.due_date, this._initialDueDate = t.due_date, this._lastCompleted = t.last_completed_at ?? "", this._inherit = t.reminders.before_days === null && t.reminders.overdue_days === null, this._beforeDays = [...t.reminders.before_days ?? []], this._overdueDays = [...t.reminders.overdue_days ?? []];
    const e = t.recurrence;
    if (e.type === "after_completion") {
      this._type = "after_completion", this._interval = e.interval_days ?? 7;
      return;
    }
    if (this._type = "fixed", e.cron) {
      this._preset = "cron", this._cron = e.cron;
      return;
    }
    this._preset = e.preset ?? "monthly", this._interval = e.interval_days ?? 7, this._startDate = e.start_date ?? E(), this._weekdays = e.weekdays ?? [1], this._dayOfMonth = e.day_of_month ?? 1, this._month = e.month ?? 1, this._day = e.day ?? 1;
  }
  _apiInstance() {
    return !this._api && this.hass && (this._api = new V(this.hass)), this._api;
  }
  _draftKey() {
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
      this._lastCompleted
    ]);
  }
  _draftRecurrence() {
    if (this._type === "after_completion")
      return { type: "after_completion", interval_days: this._interval };
    switch (this._preset) {
      case "every_n_days":
        return {
          type: "fixed",
          preset: "every_n_days",
          interval_days: this._interval,
          start_date: this._startDate
        };
      case "weekly":
        return this._weekdays.length === 0 ? null : {
          type: "fixed",
          preset: "weekly",
          weekdays: [...this._weekdays].sort((t, e) => t - e),
          start_date: this._startDate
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
  async _refreshPreview(t) {
    const e = () => this.open && t === this._previewKey, s = this._draftRecurrence();
    if (!s) {
      e() && (this._nextDue = "");
      return;
    }
    const i = this._apiInstance();
    if (!i) return;
    const r = this._type === "after_completion" && this._lastCompleted ? this._lastCompleted : void 0;
    try {
      const o = await i.previewSchedule(s, r);
      e() && (this._nextDue = o.next_due);
    } catch {
      e() && (this._nextDue = "");
    }
  }
  _addTag() {
    const t = this._tagDraft.trim();
    t && (this._tagList.includes(t) || (this._tagList = [...this._tagList, t]), this._tagDraft = "");
  }
  _removeTag(t) {
    this._tagList = this._tagList.filter((e) => e !== t);
  }
  _addReminder(t) {
    const e = this.hass?.language, s = t === "before" ? this._beforeDraft : this._overdueDraft;
    if (!/^\d+$/.test(s.trim())) {
      this._error = a(e, "invalidReminder");
      return;
    }
    const i = Number(s), r = t === "before" ? this._beforeDays : this._overdueDays;
    if (!r.includes(i)) {
      const o = [...r, i].sort((n, p) => n - p);
      t === "before" ? this._beforeDays = o : this._overdueDays = o;
    }
    t === "before" ? this._beforeDraft = "" : this._overdueDraft = "", this._error = "";
  }
  _removeReminder(t, e) {
    t === "before" ? this._beforeDays = this._beforeDays.filter((s) => s !== e) : this._overdueDays = this._overdueDays.filter((s) => s !== e);
  }
  _buildRecurrence(t) {
    if (this._type === "after_completion")
      return !Number.isInteger(this._interval) || this._interval < 1 ? (this._error = a(t, "errorInterval"), null) : { type: "after_completion", interval_days: this._interval };
    switch (this._preset) {
      case "every_n_days":
        return !Number.isInteger(this._interval) || this._interval < 1 ? (this._error = a(t, "errorInterval"), null) : {
          type: "fixed",
          preset: "every_n_days",
          interval_days: this._interval,
          start_date: this._startDate
        };
      case "weekly":
        return this._weekdays.length === 0 ? (this._error = a(t, "errorWeekday"), null) : {
          type: "fixed",
          preset: "weekly",
          weekdays: [...this._weekdays].sort((e, s) => e - s),
          start_date: this._startDate
        };
      case "monthly":
        return this._dayOfMonth < 1 || this._dayOfMonth > 31 ? (this._error = a(t, "errorYearly"), null) : { type: "fixed", preset: "monthly", day_of_month: this._dayOfMonth };
      case "yearly":
        return this._month < 1 || this._month > 12 || this._day < 1 || this._day > 31 ? (this._error = a(t, "errorYearly"), null) : { type: "fixed", preset: "yearly", month: this._month, day: this._day };
      case "cron":
        return this._cron.trim().split(/\s+/).length !== 5 ? (this._error = a(t, "errorCron"), null) : { type: "fixed", cron: this._cron.trim() };
      default:
        return this._error = a(t, "errorYearly"), null;
    }
  }
  async _save() {
    if (this._busy) return;
    const t = this.hass?.language;
    this._error = "";
    const e = this._name.trim();
    if (!e) {
      this._error = a(t, "errorName");
      return;
    }
    const s = this._buildRecurrence(t);
    if (!s) return;
    const i = {
      name: e,
      icon: this._icon || "mdi:calendar-check",
      category: this._category.trim() || null,
      tags: [...this._tagList],
      recurrence: s,
      reminders: this._inherit ? null : {
        before_days: [...this._beforeDays],
        overdue_days: [...this._overdueDays]
      }
    };
    this._dueDate && this._dueDate !== this._initialDueDate && (i.due_date = this._dueDate), !this.task && this._type === "after_completion" && this._lastCompleted && (i.last_completed_at = this._lastCompleted), this._busy = !0;
    try {
      const r = this.task ? await this._apiInstance().update(this.task.task_id, i) : await this._apiInstance().create(i);
      if (this._busy = !1, !this.open) return;
      this.dispatchEvent(new CustomEvent("saved", { detail: { task: r.task } })), this._close();
    } catch (r) {
      this._error = String(r);
    } finally {
      this._busy = !1;
    }
  }
  _close() {
    this._busy || this.dispatchEvent(new CustomEvent("closed"));
  }
  async _suggestIcon() {
    if (!(this._iconTouched || !this._name.trim())) {
      this._suggesting = !0;
      try {
        const t = await this._apiInstance().suggestIcon(this._name.trim());
        !this._iconTouched && t.icon && (this._icon = t.icon);
      } catch {
      } finally {
        this._suggesting = !1;
      }
    }
  }
  _toggleWeekday(t) {
    this._weekdays.includes(t) ? this._weekdays = this._weekdays.filter((e) => e !== t) : this._weekdays = [...this._weekdays, t];
  }
  _chip(t, e, s) {
    return d`<button class="chip ${t ? "active" : ""}" @click=${s}>${e}</button>`;
  }
  render() {
    if (!this.open) return c;
    const t = this.hass?.language, e = $t(t);
    return d`
      <div class="overlay" @click=${(s) => s.target === s.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          <header>
            <span>${this.task ? a(t, "editTitle") : a(t, "createTitle")}</span>
            <button aria-label=${a(t, "close")} @click=${this._close}>✕</button>
          </header>
          <div class="content">
            ${this._error ? d`<div class="error">${this._error}</div>` : c}
            <div class="field">
              <label>${a(t, "nameLabel")}</label>
              <input
                class="field-name"
                type="text"
                .value=${this._name}
                @input=${(s) => this._name = s.target.value}
                @blur=${this._suggestIcon}
              />
            </div>
            <div class="field">
              <label>${a(t, "iconLabel")}</label>
              ${customElements.get("ha-icon-picker") ? d`<ha-icon-picker
                    .hass=${this.hass}
                    .value=${this._icon}
                    @value-changed=${(s) => {
      this._icon = s.detail.value, this._iconTouched = !0;
    }}
                  ></ha-icon-picker>` : d`<input
                    class="field-icon"
                    type="text"
                    placeholder="mdi:calendar-check"
                    .value=${this._icon}
                    @input=${(s) => {
      this._icon = s.target.value, this._iconTouched = !0;
    }}
                  />`}
              ${this._suggesting ? d`<div class="hint">${a(t, "iconSuggesting")}</div>` : c}
            </div>
            <div class="row">
              <div class="field">
                <label>${a(t, "categoryLabel")}</label>
                <input
                  type="text"
                  .value=${this._category}
                  @input=${(s) => this._category = s.target.value}
                />
              </div>
              <div class="field">
                <label>${a(t, "tagsLabel")}</label>
                <div class="tags">
                  ${this._tagList.map(
      (s) => d`<span class="tag">
                      ${s}
                      <button type="button" @click=${() => this._removeTag(s)}>×</button>
                    </span>`
    )}
                  <input
                    class="tag-input"
                    type="text"
                    placeholder=${a(t, "tagsHint")}
                    .value=${this._tagDraft}
                    @input=${(s) => this._tagDraft = s.target.value}
                    @keydown=${(s) => {
      s.key === "Enter" && (s.preventDefault(), this._addTag());
    }}
                  />
                </div>
              </div>
            </div>
            <div class="field">
              <label>${a(t, "recurrenceLabel")}</label>
              <div class="chips">
                ${this._chip(
      this._type === "after_completion",
      a(t, "afterCompletion"),
      () => this._type = "after_completion"
    )}
                ${this._chip(this._type === "fixed", a(t, "fixedDate"), () => this._type = "fixed")}
              </div>
            </div>
            ${this._type === "after_completion" ? d`
                  <div class="row">
                    <div class="field">
                      <label>${a(t, "intervalDays", { n: this._interval })}</label>
                      <input
                        class="field-interval"
                        type="number"
                        min="1"
                        .value=${String(this._interval)}
                        @input=${(s) => this._interval = Number(s.target.value)}
                      />
                    </div>
                    <div class="field">
                      <label>${a(t, "lastCompletedLabel")}</label>
                      <input
                        type="date"
                        max=${E()}
                        ?disabled=${!!this.task}
                        .value=${this._lastCompleted}
                        @change=${(s) => this._lastCompleted = s.target.value}
                      />
                    </div>
                  </div>
                ` : d`
                  <div class="field">
                    <div class="chips">
                      ${this._chip(this._preset === "every_n_days", a(t, "everyNDays"), () => this._preset = "every_n_days")}
                      ${this._chip(this._preset === "weekly", a(t, "weekly"), () => this._preset = "weekly")}
                      ${this._chip(this._preset === "monthly", a(t, "monthly"), () => this._preset = "monthly")}
                      ${this._chip(this._preset === "yearly", a(t, "yearly"), () => this._preset = "yearly")}
                      ${this._chip(this._preset === "cron", a(t, "cron"), () => this._preset = "cron")}
                    </div>
                  </div>
                  <div class="fixed-fields">
                  ${this._preset === "every_n_days" ? d`
                        <div class="row">
                          <div class="field">
                            <label>${a(t, "intervalDays", { n: this._interval })}</label>
                            <input
                              class="field-interval"
                              type="number"
                              min="1"
                              .value=${String(this._interval)}
                              @input=${(s) => this._interval = Number(s.target.value)}
                            />
                          </div>
                          <div class="field">
                            <label>${a(t, "startDate")}</label>
                            <input
                              type="date"
                              .value=${this._startDate}
                              @change=${(s) => this._startDate = s.target.value}
                            />
                          </div>
                        </div>
                      ` : c}
                  ${this._preset === "weekly" ? d`
                        <div class="field">
                          <label>${a(t, "weekdaysLabel")}</label>
                          <div class="chips">
                            ${e.map(
      (s, i) => (
        // ISO 星期编号：1=周一 … 7=周日，标签数组下标需 +1。
        this._chip(
          this._weekdays.includes(i + 1),
          s,
          () => this._toggleWeekday(i + 1)
        )
      )
    )}
                          </div>
                        </div>
                        <div class="field">
                          <label>${a(t, "startDate")}</label>
                          <input
                            type="date"
                            .value=${this._startDate}
                            @change=${(s) => this._startDate = s.target.value}
                          />
                        </div>
                      ` : c}
                  ${this._preset === "monthly" ? d`
                        <div class="field">
                          <label>${a(t, "dayOfMonth")}</label>
                          <input
                            class="field-day"
                            type="number"
                            min="1"
                            max="31"
                            .value=${String(this._dayOfMonth)}
                            @input=${(s) => this._dayOfMonth = Number(s.target.value)}
                          />
                        </div>
                      ` : c}
                  ${this._preset === "yearly" ? d`
                        <div class="row">
                          <div class="field">
                            <label>${a(t, "monthLabel")}</label>
                            <input
                              type="number"
                              min="1"
                              max="12"
                              .value=${String(this._month)}
                              @input=${(s) => this._month = Number(s.target.value)}
                            />
                          </div>
                          <div class="field">
                            <label>${a(t, "dayLabel")}</label>
                            <input
                              class="field-day"
                              type="number"
                              min="1"
                              max="31"
                              .value=${String(this._day)}
                              @input=${(s) => this._day = Number(s.target.value)}
                            />
                          </div>
                        </div>
                      ` : c}
                  ${this._preset === "cron" ? d`
                        <div class="field">
                          <label>${a(t, "cron")}</label>
                          <input
                            type="text"
                            .value=${this._cron}
                            @input=${(s) => this._cron = s.target.value}
                          />
                          <div class="hint">0 0 1 * *</div>
                        </div>
                      ` : c}
                  </div>
                `}
            <div class="preview">
              ${this._nextDue ? a(t, "previewSchedule", { date: this._nextDue }) : a(t, "previewPending")}
            </div>
            <div class="field">
              <label>${a(t, "dueDateLabel")}</label>
              <input
                type="date"
                .value=${this._dueDate}
                @change=${(s) => this._dueDate = s.target.value}
              />
              <div class="hint">${a(t, "optionalDue")}</div>
            </div>
            <div class="field">
              <label>${a(t, "remindersLabel")}</label>
              <div class="checkbox">
                <input
                  type="checkbox"
                  .checked=${this._inherit}
                  @change=${(s) => this._inherit = s.target.checked}
                />
                <span>${a(t, "inheritReminders")}</span>
              </div>
              ${this._inherit ? c : d`
                    <div class="field">
                      <label>${a(t, "beforeLabel")}</label>
                      <div class="tags">
                        ${this._beforeDays.map(
      (s) => d`<span class="tag">
                            ${s}
                            <button type="button" @click=${() => this._removeReminder("before", s)}>×</button>
                          </span>`
    )}
                        <input
                          class="before-input"
                          type="text"
                          inputmode="numeric"
                          .value=${this._beforeDraft}
                          @input=${(s) => this._beforeDraft = s.target.value}
                          @keydown=${(s) => {
      s.key === "Enter" && (s.preventDefault(), this._addReminder("before"));
    }}
                        />
                      </div>
                    </div>
                    <div class="field">
                      <label>${a(t, "overdueLabel")}</label>
                      <div class="tags">
                        ${this._overdueDays.map(
      (s) => d`<span class="tag">
                            ${s}
                            <button type="button" @click=${() => this._removeReminder("overdue", s)}>×</button>
                          </span>`
    )}
                        <input
                          class="overdue-input"
                          type="text"
                          inputmode="numeric"
                          .value=${this._overdueDraft}
                          @input=${(s) => this._overdueDraft = s.target.value}
                          @keydown=${(s) => {
      s.key === "Enter" && (s.preventDefault(), this._addReminder("overdue"));
    }}
                        />
                      </div>
                    </div>
                    <div class="hint">${a(t, "remindersHint")}</div>
                  `}
            </div>
          </div>
          <footer>
            <button @click=${this._close}>${a(t, "cancel")}</button>
            <button class="save" ?disabled=${this._busy} @click=${this._save}>${a(t, "save")}</button>
          </footer>
        </div>
      </div>
    `;
  }
};
u.styles = N`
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
_([
  v({ type: Boolean })
], u.prototype, "open", 2);
_([
  v({ attribute: !1 })
], u.prototype, "task", 2);
_([
  v({ attribute: !1 })
], u.prototype, "hass", 2);
_([
  l()
], u.prototype, "_name", 2);
_([
  l()
], u.prototype, "_icon", 2);
_([
  l()
], u.prototype, "_category", 2);
_([
  l()
], u.prototype, "_tagList", 2);
_([
  l()
], u.prototype, "_tagDraft", 2);
_([
  l()
], u.prototype, "_type", 2);
_([
  l()
], u.prototype, "_preset", 2);
_([
  l()
], u.prototype, "_interval", 2);
_([
  l()
], u.prototype, "_startDate", 2);
_([
  l()
], u.prototype, "_weekdays", 2);
_([
  l()
], u.prototype, "_dayOfMonth", 2);
_([
  l()
], u.prototype, "_month", 2);
_([
  l()
], u.prototype, "_day", 2);
_([
  l()
], u.prototype, "_cron", 2);
_([
  l()
], u.prototype, "_lastCompleted", 2);
_([
  l()
], u.prototype, "_dueDate", 2);
_([
  l()
], u.prototype, "_initialDueDate", 2);
_([
  l()
], u.prototype, "_inherit", 2);
_([
  l()
], u.prototype, "_beforeDays", 2);
_([
  l()
], u.prototype, "_beforeDraft", 2);
_([
  l()
], u.prototype, "_overdueDays", 2);
_([
  l()
], u.prototype, "_overdueDraft", 2);
_([
  l()
], u.prototype, "_error", 2);
_([
  l()
], u.prototype, "_busy", 2);
_([
  l()
], u.prototype, "_iconTouched", 2);
_([
  l()
], u.prototype, "_suggesting", 2);
_([
  l()
], u.prototype, "_nextDue", 2);
_([
  l()
], u.prototype, "_previewKey", 2);
u = _([
  R("ha-chore-form-dialog")
], u);
var xt = Object.defineProperty, kt = Object.getOwnPropertyDescriptor, b = (t, e, s, i) => {
  for (var r = i > 1 ? void 0 : i ? kt(e, s) : e, o = t.length - 1, n; o >= 0; o--)
    (n = t[o]) && (r = (i ? n(e, s, r) : n(r)) || r);
  return i && r && xt(e, s, r), r;
};
let m = class extends k {
  constructor() {
    super(...arguments), this._loading = !0, this._error = "", this._filter = "all", this._formOpen = !1, this._subscribing = !1, this._subToken = 0;
  }
  setConfig(t) {
    this.config = t, t.default_filter && (this._filter = t.default_filter);
  }
  // 告诉 HA 可视化编辑器使用的元素；编辑器已通过顶部副作用导入注册。
  static getConfigElement() {
    return document.createElement("ha-chore-card-editor");
  }
  static getStubConfig() {
    return { default_filter: "all", show_summary: !0, compact: !1 };
  }
  getCardSize() {
    const t = this._snapshot?.tasks.length ?? 0;
    return 2 + Math.min(t, 8);
  }
  connectedCallback() {
    super.connectedCallback(), this.hass && !this._unsubscribe && !this._subscribing && this._subscribe();
  }
  disconnectedCallback() {
    this._subToken += 1, this._unsubscribe?.(), this._unsubscribe = void 0, this._subscribing = !1, super.disconnectedCallback();
  }
  updated(t) {
    t.has("hass") && this.hass && !this._unsubscribe && !this._subscribing && this._subscribe();
  }
  async _subscribe() {
    if (!this.hass || this._subscribing) return;
    this._subscribing = !0;
    const t = ++this._subToken;
    this._error = "";
    try {
      const e = await new V(this.hass).subscribe((s) => {
        t === this._subToken && (this._snapshot = s, this._loading = !1);
      });
      if (t !== this._subToken) {
        e();
        return;
      }
      this._unsubscribe = e;
    } catch (e) {
      t === this._subToken && (this._error = String(e), this._loading = !1);
    } finally {
      t === this._subToken && (this._subscribing = !1);
    }
  }
  _toast(t) {
    this.dispatchEvent(
      new CustomEvent("hass-notification", {
        detail: { message: t },
        bubbles: !0,
        composed: !0
      })
    );
  }
  _setFilter(t) {
    this._filter = t;
  }
  _toggleFacet(t) {
    this._facet?.type === t.type && this._facet.value === t.value ? this._facet = void 0 : this._facet = t;
  }
  // 各弹窗互斥打开，避免层叠与状态串扰。
  _openComplete(t) {
    this._detailTaskId = void 0, this._formOpen = !1, this._deleteTask = void 0, this._completeTask = t;
  }
  _openDetail(t) {
    this._completeTask = void 0, this._formOpen = !1, this._deleteTask = void 0, this._detailTaskId = t.task_id;
  }
  _openCreate() {
    this._completeTask = void 0, this._detailTaskId = void 0, this._deleteTask = void 0, this._formTask = null, this._formOpen = !0;
  }
  _openEdit(t) {
    this._completeTask = void 0, this._detailTaskId = void 0, this._deleteTask = void 0, this._formTask = t, this._formOpen = !0;
  }
  _openDelete(t) {
    this._completeTask = void 0, this._detailTaskId = void 0, this._formOpen = !1, this._deleteTask = t;
  }
  // 从当前快照派生详情版本标记，供已打开的弹窗在任务数据变化时刷新。
  _detailVersion() {
    const t = this._detailTaskId;
    if (!t) return;
    const e = this._snapshot?.tasks.find((s) => s.task_id === t);
    if (e)
      return `${e.due_date}|${e.last_completed_at ?? ""}|${e.status}|${e.name}`;
  }
  _renderFilterButton(t, e, s) {
    return d`
      <button
        class="filter ${this._filter === t ? "active" : ""}"
        data-filter=${t}
        @click=${() => this._setFilter(t)}
      >
        ${e}<span class="count">${s}</span>
      </button>
    `;
  }
  _renderRow(t, e) {
    const s = t.days_until_due < 0;
    return d`
      <div
        class="task-row ${s ? "overdue" : ""}"
        data-task-id=${t.task_id}
        @click=${() => this._openDetail(t)}
      >
        <div class="icon"><ha-icon .icon=${t.icon}></ha-icon></div>
        <div class="main">
          <div class="name">${t.name}</div>
          <div class="meta">${t.category ?? t.recurrence_summary}</div>
        </div>
        <div class="status">${se(t.days_until_due, e)}</div>
        <button
          class="complete"
          aria-label=${a(e, "complete")}
          @click=${(i) => {
      i.stopPropagation(), this._openComplete(t);
    }}
        >
          ✓
        </button>
      </div>
    `;
  }
  render() {
    const t = this.hass?.language, e = this._snapshot?.tasks ?? [], s = Se(e), i = at(e), r = rt(ot(e, this._filter, this._facet));
    return d`
      <ha-card class=${this.config?.compact ? "compact" : ""}>
        <div class="header">
          <div>
            <div class="title">${this.config?.title ?? a(t, "title")}</div>
            ${this.config?.show_summary === !1 ? c : d`<div class="summary">${nt(e, t ?? "en")}</div>`}
          </div>
        </div>
        <div class="filters">
          ${this._renderFilterButton("all", a(t, "all"), e.length)}
          ${this._renderFilterButton("overdue", a(t, "overdue"), s.overdue)}
          ${this._renderFilterButton("today", a(t, "today"), s.today)}
          ${this._renderFilterButton("week", a(t, "week"), s.week)}
        </div>
        ${i.length > 0 ? d`<div class="facets">
              ${i.map(
      (o) => d`
                  <button
                    class="chip ${this._facet?.type === o.type && this._facet.value === o.value ? "active" : ""}"
                    @click=${() => this._toggleFacet(o)}
                  >
                    ${o.value}
                  </button>
                `
    )}
            </div>` : c}
        ${this._loading ? d`<div class="state">${a(t, "loading")}</div>` : this._error ? d`<div class="state error">${this._error}</div>` : r.length === 0 ? d`<div class="state">${a(t, e.length === 0 ? "noTasks" : "noMatches")}</div>` : d`<div class="list">${r.map((o) => this._renderRow(o, t))}</div>`}
        <button class="add" aria-label=${a(t, "addTask")} @click=${this._openCreate}>＋</button>
      </ha-card>
      <ha-chore-complete-dialog
        .hass=${this.hass}
        .task=${this._completeTask}
        .open=${!!this._completeTask}
        @closed=${() => this._completeTask = void 0}
        @completed=${() => this._toast(a(t, "completedToast"))}
      ></ha-chore-complete-dialog>
      <ha-chore-detail-dialog
        .hass=${this.hass}
        .taskId=${this._detailTaskId}
        .version=${this._detailVersion()}
        .open=${!!this._detailTaskId}
        @closed=${() => this._detailTaskId = void 0}
        @edit=${(o) => this._openEdit(o.detail.task)}
        @delete=${(o) => this._openDelete(o.detail.task)}
        @changed=${() => this._toast(a(t, "undoneToast"))}
      ></ha-chore-detail-dialog>
      <ha-chore-form-dialog
        .hass=${this.hass}
        .task=${this._formTask ?? void 0}
        .open=${this._formOpen}
        @closed=${() => this._formOpen = !1}
        @saved=${() => {
      this._formOpen = !1, this._toast(a(t, "savedToast"));
    }}
      ></ha-chore-form-dialog>
      <ha-chore-delete-dialog
        .hass=${this.hass}
        .task=${this._deleteTask}
        .open=${!!this._deleteTask}
        @closed=${() => this._deleteTask = void 0}
        @deleted=${() => this._toast(a(t, "deletedToast"))}
      ></ha-chore-delete-dialog>
    `;
  }
};
m.styles = N`
    :host { display: block; }
    ha-card { overflow: hidden; position: relative; }
    .header {
      display: flex;
      align-items: center;
      padding: 14px 16px 8px;
    }
    .title { font-size: 15px; font-weight: 600; }
    .summary { font-size: 11px; color: var(--secondary-text-color); margin-top: 2px; }
    .add {
      position: absolute;
      right: 16px;
      bottom: 16px;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: none;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      font-size: 22px;
      cursor: pointer;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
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
    .list { padding: 0 8px 56px; }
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
      box-shadow: inset 3px 0 0 var(--error-color, #c62828);
      margin-bottom: 2px;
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
      color: var(--success-color, #2ea043);
      cursor: pointer;
      flex-shrink: 0;
    }
    .state { padding: 22px 16px; text-align: center; font-size: 12px; color: var(--secondary-text-color); }
    .state.error { color: var(--error-color); }
    @media (max-width: 360px) {
      .status { display: none; }
    }
  `;
b([
  v({ attribute: !1 })
], m.prototype, "hass", 2);
b([
  v({ attribute: !1 })
], m.prototype, "config", 2);
b([
  l()
], m.prototype, "_snapshot", 2);
b([
  l()
], m.prototype, "_loading", 2);
b([
  l()
], m.prototype, "_error", 2);
b([
  l()
], m.prototype, "_filter", 2);
b([
  l()
], m.prototype, "_facet", 2);
b([
  l()
], m.prototype, "_completeTask", 2);
b([
  l()
], m.prototype, "_detailTaskId", 2);
b([
  l()
], m.prototype, "_formTask", 2);
b([
  l()
], m.prototype, "_formOpen", 2);
b([
  l()
], m.prototype, "_deleteTask", 2);
m = b([
  R("ha-chore-card")
], m);
const ke = "ha-chore-card";
window.customCards = window.customCards ?? [];
window.customCards.some((t) => t.type === ke) || window.customCards.push({
  type: ke,
  name: "周期任务",
  description: "记录与展示周期性任务，支持完成循环与固定排期",
  preview: !0
});
export {
  V as ChoreApi,
  m as HaChoreCard,
  F as HaChoreCardEditor,
  ce as deviationText,
  ze as normalizeLang,
  se as statusText,
  a as t
};

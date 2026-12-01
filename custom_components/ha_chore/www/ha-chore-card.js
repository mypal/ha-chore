const ke = {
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
}, Pe = { zh: ke, en: Oe };
function ze(t) {
  return t?.toLowerCase().startsWith("zh") ? "zh" : "en";
}
function o(t, e, s = {}) {
  return (Pe[ze(t)][e] ?? ke[e] ?? e).replace(
    /\{(\w+)\}/g,
    (a, n) => s[n] === void 0 ? `{${n}}` : String(s[n])
  );
}
function se(t, e) {
  return t < 0 ? o(e, "overdueDays", { n: -t }) : t === 0 ? o(e, "dueToday") : o(e, "daysLeft", { n: t });
}
function ce(t, e) {
  return t < 0 ? o(e, "earlyDays", { n: -t }) : t > 0 ? o(e, "lateDays", { n: t }) : o(e, "onTime");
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
  const s = t.length === 1 ? t[0] : e.reduce((i, r, a) => i + ((n) => {
    if (n._$cssResult$ === !0) return n.cssText;
    if (typeof n == "number") return n;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + n + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + t[a + 1], t[0]);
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
    const { get: r, set: a } = Re(this.prototype, e) ?? { get() {
      return this[s];
    }, set(n) {
      this[s] = n;
    } };
    return { get: r, set(n) {
      const l = r?.call(this);
      a?.call(this, n), this.requestUpdate(e, l, i);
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
      const a = (i.converter?.toAttribute !== void 0 ? i.converter : G).toAttribute(s, i.type);
      this._$Em = e, a == null ? this.removeAttribute(r) : this.setAttribute(r, a), this._$Em = null;
    }
  }
  _$AK(e, s) {
    const i = this.constructor, r = i._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const a = i.getPropertyOptions(r), n = typeof a.converter == "function" ? { fromAttribute: a.converter } : a.converter?.fromAttribute !== void 0 ? a.converter : G;
      this._$Em = r;
      const l = n.fromAttribute(s, a.type);
      this[r] = l ?? this._$Ej?.get(r) ?? l, this._$Em = null;
    }
  }
  requestUpdate(e, s, i, r = !1, a) {
    if (e !== void 0) {
      const n = this.constructor;
      if (r === !1 && (a = this[e]), i ??= n.getPropertyOptions(e), !((i.hasChanged ?? oe)(a, s) || i.useDefault && i.reflect && a === this._$Ej?.get(e) && !this.hasAttribute(n._$Eu(e, i)))) return;
      this.C(e, s, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, s, { useDefault: i, reflect: r, wrapped: a }, n) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, n ?? s ?? this[e]), a !== !0 || n !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (s = void 0), this._$AL.set(e, s)), r === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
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
        for (const [r, a] of this._$Ep) this[r] = a;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [r, a] of i) {
        const { wrapped: n } = a, l = this[r];
        n !== !0 || this._$AL.has(r) || l === void 0 || this.C(r, void 0, a, l);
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
const ae = globalThis, fe = (t) => t, Q = ae.trustedTypes, ye = Q ? Q.createPolicy("lit-html", { createHTML: (t) => t }) : void 0, Ce = "$lit$", A = `lit$${Math.random().toFixed(9).slice(2)}$`, Te = "?" + A, qe = `<${Te}>`, z = document, B = () => z.createComment(""), W = (t) => t === null || typeof t != "object" && typeof t != "function", ne = Array.isArray, Fe = (t) => ne(t) || typeof t?.[Symbol.iterator] == "function", te = `[ 	
\f\r]`, U = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ve = /-->/g, ge = />/g, O = RegExp(`>|${te}(?:([^\\s"'>=/]+)(${te}*=${te}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), me = /'/g, be = /"/g, Ae = /^(?:script|style|textarea|title)$/i, Ve = (t) => (e, ...s) => ({ _$litType$: t, strings: e, values: s }), c = Ve(1), M = Symbol.for("lit-noChange"), h = Symbol.for("lit-nothing"), xe = /* @__PURE__ */ new WeakMap(), P = z.createTreeWalker(z, 129);
function Ee(t, e) {
  if (!ne(t) || !t.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ye !== void 0 ? ye.createHTML(e) : e;
}
const Ke = (t, e) => {
  const s = t.length - 1, i = [];
  let r, a = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", n = U;
  for (let l = 0; l < s; l++) {
    const p = t[l];
    let f, g, y = -1, D = 0;
    for (; D < p.length && (n.lastIndex = D, g = n.exec(p), g !== null); ) D = n.lastIndex, n === U ? g[1] === "!--" ? n = ve : g[1] !== void 0 ? n = ge : g[2] !== void 0 ? (Ae.test(g[2]) && (r = RegExp("</" + g[2], "g")), n = O) : g[3] !== void 0 && (n = O) : n === O ? g[0] === ">" ? (n = r ?? U, y = -1) : g[1] === void 0 ? y = -2 : (y = n.lastIndex - g[2].length, f = g[1], n = g[3] === void 0 ? O : g[3] === '"' ? be : me) : n === be || n === me ? n = O : n === ve || n === ge ? n = U : (n = O, r = void 0);
    const T = n === O && t[l + 1].startsWith("/>") ? " " : "";
    a += n === U ? p + qe : y >= 0 ? (i.push(f), p.slice(0, y) + Ce + p.slice(y) + A + T) : p + A + (y === -2 ? l : T);
  }
  return [Ee(t, a + (t[s] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class q {
  constructor({ strings: e, _$litType$: s }, i) {
    let r;
    this.parts = [];
    let a = 0, n = 0;
    const l = e.length - 1, p = this.parts, [f, g] = Ke(e, s);
    if (this.el = q.createElement(f, i), P.currentNode = this.el.content, s === 2 || s === 3) {
      const y = this.el.content.firstChild;
      y.replaceWith(...y.childNodes);
    }
    for (; (r = P.nextNode()) !== null && p.length < l; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const y of r.getAttributeNames()) if (y.endsWith(Ce)) {
          const D = g[n++], T = r.getAttribute(y).split(A), Y = /([.?@])?(.*)/.exec(D);
          p.push({ type: 1, index: a, name: Y[2], strings: T, ctor: Y[1] === "." ? Ze : Y[1] === "?" ? Je : Y[1] === "@" ? Ge : ee }), r.removeAttribute(y);
        } else y.startsWith(A) && (p.push({ type: 6, index: a }), r.removeAttribute(y));
        if (Ae.test(r.tagName)) {
          const y = r.textContent.split(A), D = y.length - 1;
          if (D > 0) {
            r.textContent = Q ? Q.emptyScript : "";
            for (let T = 0; T < D; T++) r.append(y[T], B()), P.nextNode(), p.push({ type: 2, index: ++a });
            r.append(y[D], B());
          }
        }
      } else if (r.nodeType === 8) if (r.data === Te) p.push({ type: 2, index: a });
      else {
        let y = -1;
        for (; (y = r.data.indexOf(A, y + 1)) !== -1; ) p.push({ type: 7, index: a }), y += A.length - 1;
      }
      a++;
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
  const a = W(e) ? void 0 : e._$litDirective$;
  return r?.constructor !== a && (r?._$AO?.(!1), a === void 0 ? r = void 0 : (r = new a(t), r._$AT(t, s, i)), i !== void 0 ? (s._$Co ??= [])[i] = r : s._$Cl = r), r !== void 0 && (e = I(t, r._$AS(t, e.values), r, i)), e;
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
    let a = P.nextNode(), n = 0, l = 0, p = i[0];
    for (; p !== void 0; ) {
      if (n === p.index) {
        let f;
        p.type === 2 ? f = new K(a, a.nextSibling, this, e) : p.type === 1 ? f = new p.ctor(a, p.name, p.strings, this, e) : p.type === 6 && (f = new Qe(a, this, e)), this._$AV.push(f), p = i[++l];
      }
      n !== p?.index && (a = P.nextNode(), n++);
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
    this.type = 2, this._$AH = h, this._$AN = void 0, this._$AA = e, this._$AB = s, this._$AM = i, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
    e = I(this, e, s), W(e) ? e === h || e == null || e === "" ? (this._$AH !== h && this._$AR(), this._$AH = h) : e !== this._$AH && e !== M && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Fe(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== h && W(this._$AH) ? this._$AA.nextSibling.data = e : this.T(z.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: s, _$litType$: i } = e, r = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = q.createElement(Ee(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === r) this._$AH.p(s);
    else {
      const a = new Ye(r, this), n = a.u(this.options);
      a.p(s), this.T(n), this._$AH = a;
    }
  }
  _$AC(e) {
    let s = xe.get(e.strings);
    return s === void 0 && xe.set(e.strings, s = new q(e)), s;
  }
  k(e) {
    ne(this._$AH) || (this._$AH = [], this._$AR());
    const s = this._$AH;
    let i, r = 0;
    for (const a of e) r === s.length ? s.push(i = new K(this.O(B()), this.O(B()), this, this.options)) : i = s[r], i._$AI(a), r++;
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
  constructor(e, s, i, r, a) {
    this.type = 1, this._$AH = h, this._$AN = void 0, this.element = e, this.name = s, this._$AM = r, this.options = a, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = h;
  }
  _$AI(e, s = this, i, r) {
    const a = this.strings;
    let n = !1;
    if (a === void 0) e = I(this, e, s, 0), n = !W(e) || e !== this._$AH && e !== M, n && (this._$AH = e);
    else {
      const l = e;
      let p, f;
      for (e = a[0], p = 0; p < a.length - 1; p++) f = I(this, l[i + p], s, p), f === M && (f = this._$AH[p]), n ||= !W(f) || f !== this._$AH[p], f === h ? e = h : e !== h && (e += (f ?? "") + a[p + 1]), this._$AH[p] = f;
    }
    n && !r && this.j(e);
  }
  j(e) {
    e === h ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Ze extends ee {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === h ? void 0 : e;
  }
}
class Je extends ee {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== h);
  }
}
class Ge extends ee {
  constructor(e, s, i, r, a) {
    super(e, s, i, r, a), this.type = 5;
  }
  _$AI(e, s = this) {
    if ((e = I(this, e, s, 0) ?? h) === M) return;
    const i = this._$AH, r = e === h && i !== h || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, a = e !== h && (i === h || r);
    r && this.element.removeEventListener(this.name, this, i), a && this.element.addEventListener(this.name, this, e), this._$AH = e;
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
    const a = s?.renderBefore ?? null;
    i._$litPart$ = r = new K(e.insertBefore(B(), a), a, void 0, s ?? {});
  }
  return r._$AI(t), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const le = globalThis;
class w extends L {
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
w._$litElement$ = !0, w.finalized = !0, le.litElementHydrateSupport?.({ LitElement: w });
const tt = le.litElementPolyfillSupport;
tt?.({ LitElement: w });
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
  let a = globalThis.litPropertyMetadata.get(r);
  if (a === void 0 && globalThis.litPropertyMetadata.set(r, a = /* @__PURE__ */ new Map()), i === "setter" && ((t = Object.create(t)).wrapped = !0), a.set(s.name, t), i === "accessor") {
    const { name: n } = s;
    return { set(l) {
      const p = e.get.call(this);
      e.set.call(this, l), this.requestUpdate(n, p, t, !0, l);
    }, init(l) {
      return l !== void 0 && this.C(n, void 0, t, l), l;
    } };
  }
  if (i === "setter") {
    const { name: n } = s;
    return function(l) {
      const p = this[n];
      e.call(this, l), this.requestUpdate(n, p, t, !0, l);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function v(t) {
  return (e, s) => typeof s == "object" ? it(t, e, s) : ((i, r, a) => {
    const n = r.hasOwnProperty(a);
    return r.constructor.createProperty(a, i), n ? Object.getOwnPropertyDescriptor(r, a) : void 0;
  })(t, e, s);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function d(t) {
  return v({ ...t, state: !0, attribute: !1 });
}
function rt(t) {
  const e = new Map(t.map((s, i) => [s.task_id, i]));
  return [...t].sort((s, i) => {
    const r = s.days_until_due < 0, a = i.days_until_due < 0;
    if (r !== a) return r ? -1 : 1;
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
  return s.overdue > 0 ? `${o(e, "overdue")} ${s.overdue} · ${o(e, "today")} ${s.today}` : `${o(e, "today")} ${s.today} · ${o(e, "week")} ${s.week}`;
}
var lt = Object.defineProperty, dt = Object.getOwnPropertyDescriptor, de = (t, e, s, i) => {
  for (var r = i > 1 ? void 0 : i ? dt(e, s) : e, a = t.length - 1, n; a >= 0; a--)
    (n = t[a]) && (r = (i ? n(e, s, r) : n(r)) || r);
  return i && r && lt(e, s, r), r;
};
let F = class extends w {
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
    return c`
      <div class="field">
        <label>${o(t, "configTitle")}</label>
        <input
          class="field-title"
          type="text"
          .value=${this._config.title ?? ""}
          @input=${(e) => this._update({ title: e.target.value })}
        />
      </div>
      <div class="field">
        <label>${o(t, "configFilter")}</label>
        <select
          class="field-filter"
          .value=${this._config.default_filter ?? "all"}
          @change=${(e) => this._update({ default_filter: e.target.value })}
        >
          <option value="all">${o(t, "all")}</option>
          <option value="overdue">${o(t, "overdue")}</option>
          <option value="today">${o(t, "today")}</option>
          <option value="week">${o(t, "week")}</option>
        </select>
      </div>
      <div class="field checkbox">
        <input
          type="checkbox"
          .checked=${this._config.show_summary !== !1}
          @change=${(e) => this._update({ show_summary: e.target.checked })}
        />
        <span>${o(t, "configSummary")}</span>
      </div>
      <div class="field checkbox">
        <input
          type="checkbox"
          .checked=${this._config.compact === !0}
          @change=${(e) => this._update({ compact: e.target.checked })}
        />
        <span>${o(t, "configCompact")}</span>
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
  d()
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
  for (var r = i > 1 ? void 0 : i ? pt(e, s) : e, a = t.length - 1, n; a >= 0; a--)
    (n = t[a]) && (r = (i ? n(e, s, r) : n(r)) || r);
  return i && r && ht(e, s, r), r;
};
let $ = class extends w {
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
    if (!this.open || !this.task) return h;
    const t = this.hass?.language;
    return c`
      <div class="overlay" @click=${(e) => e.target === e.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          <header>
            <span>${o(t, "completedTitle", { name: this.task.name })}</span>
            <button aria-label=${o(t, "close")} @click=${this._close}>✕</button>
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
              <span>${o(t, "lastCompletedLabel")}</span>
              <span class="grow">${this._date}</span>
              <button @click=${() => this._showDate = !this._showDate}>
                ${o(t, "change")}
              </button>
            </div>
            ${this._showDate ? c`<input type="date" max=${E()} .value=${this._date} @change=${this._onDateChanged} />` : h}
            <div class="preview">
              ${this._nextDue ? o(t, "previewNextDue", { date: this._nextDue }) : o(t, "previewPending")}
            </div>
            ${this._error ? c`<div class="error">${this._error}</div>` : h}
          </div>
          <footer>
            <button @click=${this._close}>${o(t, "cancel")}</button>
            <button class="confirm" ?disabled=${this._busy} @click=${this._confirm}>
              ${o(t, "confirm")}
            </button>
          </footer>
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
], $.prototype, "open", 2);
C([
  v({ attribute: !1 })
], $.prototype, "task", 2);
C([
  v({ attribute: !1 })
], $.prototype, "hass", 2);
C([
  d()
], $.prototype, "_date", 2);
C([
  d()
], $.prototype, "_showDate", 2);
C([
  d()
], $.prototype, "_nextDue", 2);
C([
  d()
], $.prototype, "_busy", 2);
C([
  d()
], $.prototype, "_error", 2);
$ = C([
  R("ha-chore-complete-dialog")
], $);
var ut = Object.defineProperty, _t = Object.getOwnPropertyDescriptor, H = (t, e, s, i) => {
  for (var r = i > 1 ? void 0 : i ? _t(e, s) : e, a = t.length - 1, n; a >= 0; a--)
    (n = t[a]) && (r = (i ? n(e, s, r) : n(r)) || r);
  return i && r && ut(e, s, r), r;
};
let S = class extends w {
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
    if (!this.open || !this.task) return h;
    const t = this.hass?.language;
    return c`
      <div class="overlay" @click=${(e) => e.target === e.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          <header>${o(t, "deleteTitle", { name: this.task.name })}</header>
          <div class="warning">${o(t, "deleteWarning")}</div>
          ${this._error ? c`<div class="error">${this._error}</div>` : h}
          <footer>
            <button @click=${this._close}>${o(t, "cancel")}</button>
            <button class="danger" ?disabled=${this._busy} @click=${this._confirm}>
              ${o(t, "confirmDelete")}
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
  d()
], S.prototype, "_busy", 2);
H([
  d()
], S.prototype, "_error", 2);
S = H([
  R("ha-chore-delete-dialog")
], S);
var ft = Object.defineProperty, yt = Object.getOwnPropertyDescriptor, k = (t, e, s, i) => {
  for (var r = i > 1 ? void 0 : i ? yt(e, s) : e, a = t.length - 1, n; a >= 0; a--)
    (n = t[a]) && (r = (i ? n(e, s, r) : n(r)) || r);
  return i && r && ft(e, s, r), r;
};
const Z = 5, $e = 20;
let x = class extends w {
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
  async _load(t, e, s = $e) {
    if (!this.taskId || e && this._loadingMore) return;
    const i = this._apiInstance();
    if (!i) return;
    const r = this.taskId, a = ++this._req;
    e ? this._loadingMore = !0 : (this._loading = !0, this._loadingMore = !1), this._error = "";
    try {
      const n = await i.get(r, t, s);
      if (a !== this._req) return;
      if (e && this._detail) {
        const l = [...this._detail.history], p = new Set(l.map((f) => f.id));
        for (const f of n.history)
          p.has(f.id) || (p.add(f.id), l.push(f));
        this._detail = { ...n, history: l };
      } else
        this._detail = n;
    } catch (n) {
      if (a !== this._req) return;
      this._error = String(n);
    } finally {
      a === this._req && (e ? this._loadingMore = !1 : this._loading = !1);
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
    return c`<div class="metric"><span class="value">${t}</span><span class="label">${e}</span></div>`;
  }
  render() {
    if (!this.open) return h;
    const t = this.hass?.language, e = this._detail;
    return c`
      <div class="overlay" @click=${(s) => s.target === s.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          ${e ? c`
                <header>
                  <div class="icon"><ha-icon .icon=${e.task.icon}></ha-icon></div>
                  <div>
                    <div class="name">${e.task.name}</div>
                    <div class="meta">${e.task.category ? `${e.task.category} · ${e.task.recurrence_summary}` : e.task.recurrence_summary}</div>
                  </div>
                  <button aria-label=${o(t, "close")} @click=${this._close}>✕</button>
                </header>
                <div class="content">
                  <div class="next">
                    <span>${o(t, "nextDue")} · ${e.task.due_date}</span>
                    <strong>${se(e.task.days_until_due, t)}</strong>
                  </div>
                  <div class="metrics">
                    ${this._metric(String(e.stats.total), o(t, "statsCompleted"))}
                    ${this._metric(ct(e.stats.on_time_rate), o(t, "statsOnTime"))}
                    ${this._metric(
      e.stats.avg_deviation === null ? "—" : ce(e.stats.avg_deviation, t),
      o(t, "statsAvgDeviation")
    )}
                    ${this._metric(String(e.stats.current_streak), o(t, "statsStreak"))}
                  </div>
                  <div class="secondary">
                    <span>${o(t, "maxOverdue")} <strong>${e.stats.max_overdue === null ? "—" : e.stats.max_overdue}</strong></span>
                    <span>${o(t, "avgInterval")} <strong>${e.stats.avg_interval === null ? "—" : e.stats.avg_interval}</strong></span>
                    <span>${o(t, "lastCompleted")} <strong>${e.stats.last_completed_at ?? "—"}</strong></span>
                  </div>
                  <div class="section-title">
                    <span>${o(t, "history")}</span>
                    <span>${o(t, "historyCount", { n: e.history_total })}</span>
                  </div>
                  ${e.history.length === 0 ? c`<div class="empty">${o(t, "emptyHistory")}</div>` : c`<ol class="timeline">
                        ${e.history.map(
      (s, i) => c`
                            <li>
                              <span class="dot ${s.deviation_days > 0 ? "late" : ""}"></span>
                              <div class="history-main">
                                <span class="date">${s.completed_at}</span>
                                <span class="deviation">${ce(s.deviation_days, t)}</span>
                                <span class="due">${o(t, "dueAtCompletion", { date: s.due_date_at_completion })}</span>
                              </div>
                              ${s.retroactive ? c`<span class="badge">${o(t, "retroactive")}</span>` : h}
                              ${i === 0 ? c`<button class="undo" ?disabled=${this._busy} @click=${this._undo}>
                                    ${o(t, "undo")}
                                  </button>` : h}
                            </li>
                          `
    )}
                      </ol>`}
                  ${e.history.length < e.history_total ? c`<button class="load-more" ?disabled=${this._loadingMore} @click=${() => this._load(e.history.length, !0, $e)}>
                        ${e.history.length <= Z ? o(t, "viewAll") : o(t, "loadMore")}
                      </button>` : h}
                  ${this._error ? c`<div class="error">${this._error}</div>` : h}
                </div>
                <footer>
                  <button @click=${this._emitEdit}>${o(t, "edit")}</button>
                  <button class="danger" @click=${this._emitDelete}>${o(t, "delete")}</button>
                </footer>
              ` : c`
                <div class="content" style="padding-top:16px">
                  ${this._loading ? c`<div class="empty">${o(t, "loading")}</div>` : h}
                  ${this._error ? c`<div class="error">${this._error}</div>` : h}
                  ${this._loading ? h : c`<button class="load-more retry" @click=${this._retry}>
                        ${o(t, "retry")}
                      </button>`}
                </div>
                <footer><button @click=${this._close}>${o(t, "close")}</button></footer>
              `}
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
k([
  v({ type: Boolean })
], x.prototype, "open", 2);
k([
  v({ attribute: !1 })
], x.prototype, "taskId", 2);
k([
  v({ attribute: !1 })
], x.prototype, "version", 2);
k([
  v({ attribute: !1 })
], x.prototype, "hass", 2);
k([
  d()
], x.prototype, "_detail", 2);
k([
  d()
], x.prototype, "_loading", 2);
k([
  d()
], x.prototype, "_loadingMore", 2);
k([
  d()
], x.prototype, "_error", 2);
k([
  d()
], x.prototype, "_busy", 2);
x = k([
  R("ha-chore-detail-dialog")
], x);
var vt = Object.defineProperty, gt = Object.getOwnPropertyDescriptor, _ = (t, e, s, i) => {
  for (var r = i > 1 ? void 0 : i ? gt(e, s) : e, a = t.length - 1, n; a >= 0; a--)
    (n = t[a]) && (r = (i ? n(e, s, r) : n(r)) || r);
  return i && r && vt(e, s, r), r;
};
const mt = ["一", "二", "三", "四", "五", "六", "日"], bt = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function xt(t) {
  return t?.toLowerCase().startsWith("zh") ? mt : bt;
}
let u = class extends w {
  constructor() {
    super(...arguments), this.open = !1, this.existingCategories = [], this.existingTags = [], this._name = "", this._icon = "mdi:calendar-check", this._category = "", this._categoryOpen = !1, this._tagList = [], this._tagDraft = "", this._tagsOpen = !1, this._type = "after_completion", this._preset = "monthly", this._interval = 7, this._startDate = E(), this._weekdays = [1], this._dayOfMonth = 1, this._month = 1, this._day = 1, this._cron = "0 0 1 * *", this._lastCompleted = "", this._dueDate = "", this._initialDueDate = "", this._inherit = !0, this._beforeDays = [], this._beforeDraft = "", this._overdueDays = [], this._overdueDraft = "", this._error = "", this._busy = !1, this._iconTouched = !1, this._suggesting = !1, this._nextDue = "", this._previewKey = "";
  }
  updated(t) {
    if (this.open && (t.has("open") || t.has("task")) && this._reset(), this.open) {
      const e = this._draftKey();
      e !== this._previewKey && (this._previewKey = e, this._refreshPreview(e));
    }
  }
  _reset() {
    const t = this.task;
    if (this._error = "", this._busy = !1, this._suggesting = !1, this._iconTouched = !!t, this._type = "after_completion", this._preset = "monthly", this._interval = 7, this._startDate = E(), this._weekdays = [1], this._dayOfMonth = 1, this._month = 1, this._day = 1, this._cron = "0 0 1 * *", this._inherit = !0, this._beforeDays = [], this._beforeDraft = "", this._overdueDays = [], this._overdueDraft = "", this._dueDate = "", this._initialDueDate = "", this._lastCompleted = "", this._nextDue = "", this._previewKey = "", this._name = "", this._icon = "mdi:calendar-check", this._category = "", this._categoryOpen = !1, this._tagList = [], this._tagDraft = "", this._tagsOpen = !1, !t) {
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
      const a = await i.previewSchedule(s, r);
      e() && (this._nextDue = a.next_due);
    } catch {
      e() && (this._nextDue = "");
    }
  }
  _selectTag(t) {
    this._tagList.includes(t) || (this._tagList = [...this._tagList, t]), this._tagDraft = "";
  }
  _addTag() {
    const t = this._tagDraft.trim();
    t && this._selectTag(t);
  }
  _removeTag(t) {
    this._tagList = this._tagList.filter((e) => e !== t);
  }
  _filteredOptions(t, e, s = []) {
    const i = e.trim().toLowerCase();
    return t.filter(
      (r) => !s.includes(r) && (!i || r.toLowerCase().includes(i))
    );
  }
  _renderDropdown(t, e, s, i) {
    return e.length === 0 ? h : c`
      <div class="dropdown ${t}">
        ${e.map(
      (r) => c`
            <button
              type="button"
              class="dropdown-item ${r === i ? "selected" : ""}"
              @mousedown=${(a) => a.preventDefault()}
              @click=${() => s(r)}
            >
              ${r}
            </button>
          `
    )}
      </div>
    `;
  }
  _addReminder(t) {
    const e = this.hass?.language, s = t === "before" ? this._beforeDraft : this._overdueDraft;
    if (!/^\d+$/.test(s.trim())) {
      this._error = o(e, "invalidReminder");
      return;
    }
    const i = Number(s), r = t === "before" ? this._beforeDays : this._overdueDays;
    if (!r.includes(i)) {
      const a = [...r, i].sort((n, l) => n - l);
      t === "before" ? this._beforeDays = a : this._overdueDays = a;
    }
    t === "before" ? this._beforeDraft = "" : this._overdueDraft = "", this._error = "";
  }
  _removeReminder(t, e) {
    t === "before" ? this._beforeDays = this._beforeDays.filter((s) => s !== e) : this._overdueDays = this._overdueDays.filter((s) => s !== e);
  }
  _buildRecurrence(t) {
    if (this._type === "after_completion")
      return !Number.isInteger(this._interval) || this._interval < 1 ? (this._error = o(t, "errorInterval"), null) : { type: "after_completion", interval_days: this._interval };
    switch (this._preset) {
      case "every_n_days":
        return !Number.isInteger(this._interval) || this._interval < 1 ? (this._error = o(t, "errorInterval"), null) : {
          type: "fixed",
          preset: "every_n_days",
          interval_days: this._interval,
          start_date: this._startDate
        };
      case "weekly":
        return this._weekdays.length === 0 ? (this._error = o(t, "errorWeekday"), null) : {
          type: "fixed",
          preset: "weekly",
          weekdays: [...this._weekdays].sort((e, s) => e - s),
          start_date: this._startDate
        };
      case "monthly":
        return this._dayOfMonth < 1 || this._dayOfMonth > 31 ? (this._error = o(t, "errorYearly"), null) : { type: "fixed", preset: "monthly", day_of_month: this._dayOfMonth };
      case "yearly":
        return this._month < 1 || this._month > 12 || this._day < 1 || this._day > 31 ? (this._error = o(t, "errorYearly"), null) : { type: "fixed", preset: "yearly", month: this._month, day: this._day };
      case "cron":
        return this._cron.trim().split(/\s+/).length !== 5 ? (this._error = o(t, "errorCron"), null) : { type: "fixed", cron: this._cron.trim() };
      default:
        return this._error = o(t, "errorYearly"), null;
    }
  }
  async _save() {
    if (this._busy) return;
    const t = this.hass?.language;
    this._error = "";
    const e = this._name.trim();
    if (!e) {
      this._error = o(t, "errorName");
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
    return c`<button class="chip ${t ? "active" : ""}" @click=${s}>${e}</button>`;
  }
  render() {
    if (!this.open) return h;
    const t = this.hass?.language, e = xt(t);
    return c`
      <div class="overlay" @click=${(s) => s.target === s.currentTarget && this._close()}>
        <div class="dialog" role="dialog" aria-modal="true">
          <header>
            <span>${this.task ? o(t, "editTitle") : o(t, "createTitle")}</span>
            <button aria-label=${o(t, "close")} @click=${this._close}>✕</button>
          </header>
          <div class="content">
            ${this._error ? c`<div class="error">${this._error}</div>` : h}
            <div class="field">
              <label>${o(t, "nameLabel")}</label>
              <input
                class="field-name"
                type="text"
                .value=${this._name}
                @input=${(s) => this._name = s.target.value}
                @blur=${this._suggestIcon}
              />
            </div>
            <div class="field">
              <label>${o(t, "iconLabel")}</label>
              ${customElements.get("ha-icon-picker") ? c`<ha-icon-picker
                    .hass=${this.hass}
                    .value=${this._icon}
                    @value-changed=${(s) => {
      this._icon = s.detail.value, this._iconTouched = !0;
    }}
                  ></ha-icon-picker>` : c`<input
                    class="field-icon"
                    type="text"
                    placeholder="mdi:calendar-check"
                    .value=${this._icon}
                    @input=${(s) => {
      this._icon = s.target.value, this._iconTouched = !0;
    }}
                  />`}
              ${this._suggesting ? c`<div class="hint">${o(t, "iconSuggesting")}</div>` : h}
            </div>
            <div class="row">
              <div class="field">
                <label>${o(t, "categoryLabel")}</label>
                <div class="dropdown-wrap">
                  <input
                    class="field-category"
                    type="text"
                    .value=${this._category}
                    @focus=${() => this._categoryOpen = !0}
                    @blur=${() => this._categoryOpen = !1}
                    @input=${(s) => {
      this._category = s.target.value, this._categoryOpen = !0;
    }}
                    @keydown=${(s) => {
      s.key === "Escape" && (this._categoryOpen = !1);
    }}
                  />
                  ${this._categoryOpen ? this._renderDropdown(
      "category-dropdown",
      this._filteredOptions(this.existingCategories, this._category),
      (s) => {
        this._category = s, this._categoryOpen = !1;
      },
      this._category.trim()
    ) : h}
                </div>
              </div>
              <div class="field">
                <label>${o(t, "tagsLabel")}</label>
                <div class="dropdown-wrap">
                  <div class="tags">
                    ${this._tagList.map(
      (s) => c`<span class="tag">
                        ${s}
                        <button type="button" @click=${() => this._removeTag(s)}>×</button>
                      </span>`
    )}
                    <input
                      class="tag-input"
                      type="text"
                      placeholder=${o(t, "tagsHint")}
                      .value=${this._tagDraft}
                      @focus=${() => this._tagsOpen = !0}
                      @blur=${() => this._tagsOpen = !1}
                      @input=${(s) => {
      this._tagDraft = s.target.value, this._tagsOpen = !0;
    }}
                      @keydown=${(s) => {
      s.key === "Enter" ? (s.preventDefault(), this._addTag()) : s.key === "Escape" && (this._tagsOpen = !1);
    }}
                    />
                  </div>
                  ${this._tagsOpen ? this._renderDropdown(
      "tags-dropdown",
      this._filteredOptions(this.existingTags, this._tagDraft, this._tagList),
      (s) => this._selectTag(s)
    ) : h}
                </div>
              </div>
            </div>
            <div class="field">
              <label>${o(t, "recurrenceLabel")}</label>
              <div class="chips">
                ${this._chip(
      this._type === "after_completion",
      o(t, "afterCompletion"),
      () => this._type = "after_completion"
    )}
                ${this._chip(this._type === "fixed", o(t, "fixedDate"), () => this._type = "fixed")}
              </div>
            </div>
            ${this._type === "after_completion" ? c`
                  <div class="row">
                    <div class="field">
                      <label>${o(t, "intervalDays", { n: this._interval })}</label>
                      <input
                        class="field-interval"
                        type="number"
                        min="1"
                        .value=${String(this._interval)}
                        @input=${(s) => this._interval = Number(s.target.value)}
                      />
                    </div>
                    <div class="field">
                      <label>${o(t, "lastCompletedLabel")}</label>
                      <input
                        type="date"
                        max=${E()}
                        ?disabled=${!!this.task}
                        .value=${this._lastCompleted}
                        @change=${(s) => this._lastCompleted = s.target.value}
                      />
                    </div>
                  </div>
                ` : c`
                  <div class="field">
                    <div class="chips">
                      ${this._chip(this._preset === "every_n_days", o(t, "everyNDays"), () => this._preset = "every_n_days")}
                      ${this._chip(this._preset === "weekly", o(t, "weekly"), () => this._preset = "weekly")}
                      ${this._chip(this._preset === "monthly", o(t, "monthly"), () => this._preset = "monthly")}
                      ${this._chip(this._preset === "yearly", o(t, "yearly"), () => this._preset = "yearly")}
                      ${this._chip(this._preset === "cron", o(t, "cron"), () => this._preset = "cron")}
                    </div>
                  </div>
                  <div class="fixed-fields">
                  ${this._preset === "every_n_days" ? c`
                        <div class="row">
                          <div class="field">
                            <label>${o(t, "intervalDays", { n: this._interval })}</label>
                            <input
                              class="field-interval"
                              type="number"
                              min="1"
                              .value=${String(this._interval)}
                              @input=${(s) => this._interval = Number(s.target.value)}
                            />
                          </div>
                          <div class="field">
                            <label>${o(t, "startDate")}</label>
                            <input
                              type="date"
                              .value=${this._startDate}
                              @change=${(s) => this._startDate = s.target.value}
                            />
                          </div>
                        </div>
                      ` : h}
                  ${this._preset === "weekly" ? c`
                        <div class="field">
                          <label>${o(t, "weekdaysLabel")}</label>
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
                          <label>${o(t, "startDate")}</label>
                          <input
                            type="date"
                            .value=${this._startDate}
                            @change=${(s) => this._startDate = s.target.value}
                          />
                        </div>
                      ` : h}
                  ${this._preset === "monthly" ? c`
                        <div class="field">
                          <label>${o(t, "dayOfMonth")}</label>
                          <input
                            class="field-day"
                            type="number"
                            min="1"
                            max="31"
                            .value=${String(this._dayOfMonth)}
                            @input=${(s) => this._dayOfMonth = Number(s.target.value)}
                          />
                        </div>
                      ` : h}
                  ${this._preset === "yearly" ? c`
                        <div class="row">
                          <div class="field">
                            <label>${o(t, "monthLabel")}</label>
                            <input
                              type="number"
                              min="1"
                              max="12"
                              .value=${String(this._month)}
                              @input=${(s) => this._month = Number(s.target.value)}
                            />
                          </div>
                          <div class="field">
                            <label>${o(t, "dayLabel")}</label>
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
                      ` : h}
                  ${this._preset === "cron" ? c`
                        <div class="field">
                          <label>${o(t, "cron")}</label>
                          <input
                            type="text"
                            .value=${this._cron}
                            @input=${(s) => this._cron = s.target.value}
                          />
                          <div class="hint">0 0 1 * *</div>
                        </div>
                      ` : h}
                  </div>
                `}
            <div class="preview">
              ${this._nextDue ? o(t, "previewSchedule", { date: this._nextDue }) : o(t, "previewPending")}
            </div>
            <div class="field">
              <label>${o(t, "dueDateLabel")}</label>
              <input
                type="date"
                .value=${this._dueDate}
                @change=${(s) => this._dueDate = s.target.value}
              />
              <div class="hint">${o(t, "optionalDue")}</div>
            </div>
            <div class="field">
              <label>${o(t, "remindersLabel")}</label>
              <div class="checkbox">
                <input
                  type="checkbox"
                  .checked=${this._inherit}
                  @change=${(s) => this._inherit = s.target.checked}
                />
                <span>${o(t, "inheritReminders")}</span>
              </div>
              ${this._inherit ? h : c`
                    <div class="field">
                      <label>${o(t, "beforeLabel")}</label>
                      <div class="tags">
                        ${this._beforeDays.map(
      (s) => c`<span class="tag">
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
                      <label>${o(t, "overdueLabel")}</label>
                      <div class="tags">
                        ${this._overdueDays.map(
      (s) => c`<span class="tag">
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
                    <div class="hint">${o(t, "remindersHint")}</div>
                  `}
            </div>
          </div>
          <footer>
            <button @click=${this._close}>${o(t, "cancel")}</button>
            <button class="save" ?disabled=${this._busy} @click=${this._save}>${o(t, "save")}</button>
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
  v({ attribute: !1 })
], u.prototype, "existingCategories", 2);
_([
  v({ attribute: !1 })
], u.prototype, "existingTags", 2);
_([
  d()
], u.prototype, "_name", 2);
_([
  d()
], u.prototype, "_icon", 2);
_([
  d()
], u.prototype, "_category", 2);
_([
  d()
], u.prototype, "_categoryOpen", 2);
_([
  d()
], u.prototype, "_tagList", 2);
_([
  d()
], u.prototype, "_tagDraft", 2);
_([
  d()
], u.prototype, "_tagsOpen", 2);
_([
  d()
], u.prototype, "_type", 2);
_([
  d()
], u.prototype, "_preset", 2);
_([
  d()
], u.prototype, "_interval", 2);
_([
  d()
], u.prototype, "_startDate", 2);
_([
  d()
], u.prototype, "_weekdays", 2);
_([
  d()
], u.prototype, "_dayOfMonth", 2);
_([
  d()
], u.prototype, "_month", 2);
_([
  d()
], u.prototype, "_day", 2);
_([
  d()
], u.prototype, "_cron", 2);
_([
  d()
], u.prototype, "_lastCompleted", 2);
_([
  d()
], u.prototype, "_dueDate", 2);
_([
  d()
], u.prototype, "_initialDueDate", 2);
_([
  d()
], u.prototype, "_inherit", 2);
_([
  d()
], u.prototype, "_beforeDays", 2);
_([
  d()
], u.prototype, "_beforeDraft", 2);
_([
  d()
], u.prototype, "_overdueDays", 2);
_([
  d()
], u.prototype, "_overdueDraft", 2);
_([
  d()
], u.prototype, "_error", 2);
_([
  d()
], u.prototype, "_busy", 2);
_([
  d()
], u.prototype, "_iconTouched", 2);
_([
  d()
], u.prototype, "_suggesting", 2);
_([
  d()
], u.prototype, "_nextDue", 2);
_([
  d()
], u.prototype, "_previewKey", 2);
u = _([
  R("ha-chore-form-dialog")
], u);
var $t = Object.defineProperty, wt = Object.getOwnPropertyDescriptor, b = (t, e, s, i) => {
  for (var r = i > 1 ? void 0 : i ? wt(e, s) : e, a = t.length - 1, n; a >= 0; a--)
    (n = t[a]) && (r = (i ? n(e, s, r) : n(r)) || r);
  return i && r && $t(e, s, r), r;
};
let m = class extends w {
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
    return c`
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
    return c`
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
          aria-label=${o(e, "complete")}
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
    const t = this.hass?.language, e = this._snapshot?.tasks ?? [], s = Se(e), i = at(e), r = i.filter((l) => l.type === "category").map((l) => l.value), a = i.filter((l) => l.type === "tag").map((l) => l.value), n = rt(ot(e, this._filter, this._facet));
    return c`
      <ha-card class=${this.config?.compact ? "compact" : ""}>
        <div class="header">
          <div class="header-main">
            <div class="title">${this.config?.title ?? o(t, "title")}</div>
            ${this.config?.show_summary === !1 ? h : c`<div class="summary">${nt(e, t ?? "en")}</div>`}
          </div>
          <button class="add" aria-label=${o(t, "addTask")} @click=${this._openCreate}>＋</button>
        </div>
        <div class="filters">
          ${this._renderFilterButton("all", o(t, "all"), e.length)}
          ${this._renderFilterButton("overdue", o(t, "overdue"), s.overdue)}
          ${this._renderFilterButton("today", o(t, "today"), s.today)}
          ${this._renderFilterButton("week", o(t, "week"), s.week)}
        </div>
        ${i.length > 0 ? c`<div class="facets">
              ${i.map(
      (l) => c`
                  <button
                    class="chip ${this._facet?.type === l.type && this._facet.value === l.value ? "active" : ""}"
                    @click=${() => this._toggleFacet(l)}
                  >
                    ${l.value}
                  </button>
                `
    )}
            </div>` : h}
        ${this._loading ? c`<div class="state">${o(t, "loading")}</div>` : this._error ? c`<div class="state error">${this._error}</div>` : n.length === 0 ? c`<div class="state">${o(t, e.length === 0 ? "noTasks" : "noMatches")}</div>` : c`<div class="list">${n.map((l) => this._renderRow(l, t))}</div>`}
      </ha-card>
      <ha-chore-complete-dialog
        .hass=${this.hass}
        .task=${this._completeTask}
        .open=${!!this._completeTask}
        @closed=${() => this._completeTask = void 0}
        @completed=${() => this._toast(o(t, "completedToast"))}
      ></ha-chore-complete-dialog>
      <ha-chore-detail-dialog
        .hass=${this.hass}
        .taskId=${this._detailTaskId}
        .version=${this._detailVersion()}
        .open=${!!this._detailTaskId}
        @closed=${() => this._detailTaskId = void 0}
        @edit=${(l) => this._openEdit(l.detail.task)}
        @delete=${(l) => this._openDelete(l.detail.task)}
        @changed=${() => this._toast(o(t, "undoneToast"))}
      ></ha-chore-detail-dialog>
      <ha-chore-form-dialog
        .hass=${this.hass}
        .task=${this._formTask ?? void 0}
        .existingCategories=${r}
        .existingTags=${a}
        .open=${this._formOpen}
        @closed=${() => this._formOpen = !1}
        @saved=${() => {
      this._formOpen = !1, this._toast(o(t, "savedToast"));
    }}
      ></ha-chore-form-dialog>
      <ha-chore-delete-dialog
        .hass=${this.hass}
        .task=${this._deleteTask}
        .open=${!!this._deleteTask}
        @closed=${() => this._deleteTask = void 0}
        @deleted=${() => this._toast(o(t, "deletedToast"))}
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
b([
  v({ attribute: !1 })
], m.prototype, "hass", 2);
b([
  v({ attribute: !1 })
], m.prototype, "config", 2);
b([
  d()
], m.prototype, "_snapshot", 2);
b([
  d()
], m.prototype, "_loading", 2);
b([
  d()
], m.prototype, "_error", 2);
b([
  d()
], m.prototype, "_filter", 2);
b([
  d()
], m.prototype, "_facet", 2);
b([
  d()
], m.prototype, "_completeTask", 2);
b([
  d()
], m.prototype, "_detailTaskId", 2);
b([
  d()
], m.prototype, "_formTask", 2);
b([
  d()
], m.prototype, "_formOpen", 2);
b([
  d()
], m.prototype, "_deleteTask", 2);
m = b([
  R("ha-chore-card")
], m);
const we = "ha-chore-card";
window.customCards = window.customCards ?? [];
window.customCards.some((t) => t.type === we) || window.customCards.push({
  type: we,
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
  o as t
};

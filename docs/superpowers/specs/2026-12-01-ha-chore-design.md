# 周期任务 Home Assistant 集成设计（ha_chore）

- 日期：2026-12-01
- 状态：设计已确认，待实现
- 组件域：`ha_chore`
- 分发：单个 HACS 仓库，集成托管卡片前端资源

## 1. 背景与目标

在 Home Assistant 中管理家庭周期性事务（打扫、换滤芯/电池、还款、体检等），需要：

- 一个自定义集成完整管理任务的新增、修改、删除、完成与撤销。
- 两类周期：
  - **按完成时间循环**：下次到期 = 实际完成日期 + 周期天数，提前或逾期完成都以完成日为起点。
  - **固定日期**：按固定排期发生，完成不改变排期。
- 周期最小颗粒度为天，不要求用户设置时分秒。
- 一套配套卡片，支持列表展示、逾期突出、完成确认、详情统计、表单增删改查。
- 面向自动化的服务与事件，以及可直接导入的提醒蓝图。

第一版只做上述范围，明确不做暂停/跳过、多用户负责人、内置推送渠道、日历实体、导入导出等（见第 11 节）。

## 2. 决策记录

| 议题 | 结论 |
|---|---|
| 循环次数 | 不设总次数上限，删除该字段；已完成次数只做统计 |
| 实体模型 | 全量组合：每任务一个 sensor + 事件 + 汇总 sensor + 自动化蓝图 |
| 固定周期配置 | 可视化预设（每 N 天/每周/每月/每年）+ 高级 cron |
| 提醒配置层级 | 每任务可配多条偏移，未配置时继承全局默认 |
| 到期判定时刻 | 全局每日检查时刻（默认 09:00），任务只存日期 |
| 第一版附加功能 | 补录完成时间、撤销完成、分类/标签与筛选；不做暂停与跳过 |
| 分发方式 | 单仓库，集成启动时自动注册并加载卡片 |
| 列表布局 | 紧凑单行列表（A） |
| 详情弹窗 | 指标优先布局（A 的四宫格）+ 时间线历史（B） |
| 表单布局 | 单页表单（A） |
| 完成确认 | 简洁确认（A），默认今天，可展开补录日期 |
| 图标选择 | 复用 HA 原生 `<ha-icon-picker>`；名称推荐由集成内置关键词表提供 |

## 3. 总体架构

### 3.1 目录结构

```
ha-chore/
├── custom_components/ha_chore/
│   ├── __init__.py          # 入口：加载/卸载、注册服务/WS/事件/前端
│   ├── manifest.json
│   ├── const.py
│   ├── config_flow.py       # 全局设置与选项
│   ├── models.py            # 数据类、序列化、校验
│   ├── store.py             # 持久化、schema 版本与迁移
│   ├── schedule.py          # 纯函数：下次到期计算与排期解析
│   ├── manager.py           # 任务 CRUD、完成/撤销、统计
│   ├── coordinator.py       # 每日检查、状态迁移、事件去重
│   ├── sensor.py            # 每任务 sensor + 汇总 sensor
│   ├── services.py
│   ├── services.yaml
│   ├── websocket_api.py     # 卡片通道：命令与订阅
│   ├── frontend.py          # 注册卡片静态资源并自动加载
│   ├── www/ha-chore-card.js # 卡片构建产物（提交进仓库）
│   ├── icon_suggestions.py  # 中文关键词 → MDI 图标映射
│   ├── translations/        # zh-Hans / en
│   └── blueprints/automation/ha_chore/notify.yaml
├── frontend/                # 卡片源码（Lit + TypeScript + Vite）
├── tests/                   # 后端 pytest
├── hacs.json
└── README.md
```

### 3.2 模块职责

| 模块 | 职责 | 不做什么 |
|---|---|---|
| `schedule.py` | 纯日期计算：第一类"完成日 + 间隔"、第二类预设/cron 的下一次排期 | 不碰存储与 HA |
| `store.py` | 读写 JSON、schema 版本与迁移、损坏恢复 | 不计算业务 |
| `manager.py` | 任务 CRUD、完成/撤销、统计计算、写操作串行化 | 不直接发事件 |
| `coordinator.py` | 每日检查、状态迁移、事件去重与补偿 | 不处理 WS |
| `websocket_api.py` | 卡片通道：命令 + 实时订阅 | 不写存储 |
| `sensor.py` | 每任务 sensor、汇总 sensor | 不做排期计算 |
| `frontend.py` | 静态资源注册、自动注入卡片 JS | 不包含业务 |
| `icon_suggestions.py` | 中文关键词到 MDI 图标的推荐 | 不负责最终选择 |

### 3.3 数据流

- **卡片操作**：卡片 → WS 命令 → `manager` → `store` → 通知 coordinator → 更新实体 → WS 订阅把最新快照推回所有客户端。
- **自动触发**：每日检查时刻 → coordinator 遍历任务 → 计算状态 → 与已发记录比对 → 仅迁移时发事件 → 更新 sensor。
- **服务调用**：自动化 → `ha_chore.*` 服务 → `manager`，与卡片共用同一套逻辑。
- **重启恢复**：加载 store → 立即重算所有任务状态 → 实体恢复正确值；事件按"每周期每偏移只发一次"决定是否补发。

### 3.4 一致性约定

- 所有写操作经过 `manager` 的 `asyncio.Lock`，避免卡片与自动化并发修改同一任务。
- 卡片不直接改实体状态，只通过 WS；实体是只读投影。
- 日期按 HA 配置时区的**本地日期**处理，存储为 ISO 日期字符串，不存 UTC 时间戳。

## 4. 数据模型

### 4.1 存储结构

`homeassistant.helpers.storage.Store`，key 为 `ha_chore.tasks`，版本 `1`：

```json
{
  "version": 1,
  "tasks": {
    "<uuid>": {
      "id": "<uuid>",
      "name": "换净水器滤芯",
      "icon": "mdi:water-filter",
      "category": "家居维护",
      "tags": ["耗材"],
      "recurrence": {
        "type": "after_completion",
        "interval_days": 90
      },
      "due_date": "2026-12-20",
      "last_completed_at": "2026-09-21",
      "reminders": {
        "before_days": [7, 1],
        "overdue_days": [1]
      },
      "notified": {
        "cycle": "2026-12-20",
        "keys": ["before:7", "due"]
      },
      "created_at": "2026-09-01T10:00:00+08:00",
      "updated_at": "2026-09-21T20:00:00+08:00",
      "history": [
        {
          "id": "<uuid>",
          "completed_at": "2026-09-21",
          "logged_at": "2026-09-21T20:00:00+08:00",
          "due_date_at_completion": "2026-09-18",
          "deviation_days": -3,
          "retroactive": false,
          "prev_due_date": "2026-09-18",
          "prev_last_completed_at": "2026-06-20"
        }
      ]
    }
  }
}
```

字段说明：

- `due_date` 是唯一的权威"下次到期日"；`last_completed_at` 只用于统计与第一类任务重算。
- `reminders` 为 `null` 时继承全局默认；非 `null` 时完全覆盖全局默认。空数组表示明确关闭对应的提前或逾期提醒，不等同于继承。
- `notified.cycle` 记录当前周期对应的 `due_date`；到期日变化时重置 `keys`。
- `deviation_days = completed_at - due_date_at_completion`：负数提前、正数逾期、0 准时。
- `prev_*` 用于撤销最近一次完成。
- `history` 默认全量保留；全局设置可限制保留条数（0 表示不限）。
- 分类为单值字符串，标签为字符串数组，二者都参与筛选。

### 4.2 两类任务的时间规则

| 场景 | 第一类：按完成时间循环 | 第二类：固定周期 |
|---|---|---|
| 创建 | 填"上次完成日期"（默认今天）→ `due = 该日期 + interval_days`；基线不计入完成次数 | 按预设/cron 取 **≥ 今天** 的第一个排期 |
| 完成 | `due = completed_at + interval_days`，`last_completed_at = completed_at` | `due = 下一个排期(严格晚于 max(当前 due_date, completed_at))` |
| 补录完成 | 同上，但 `completed_at` 不能早于上一次完成 | 同上，允许补录过去日期 |
| 撤销最近一次完成 | 恢复 `prev_due_date` 与 `prev_last_completed_at` | 恢复 `prev_due_date` |

第二类举例（每月 1 号）：

- 11/28 提前完成（当前 due=12/1）→ 下次 = 1/1，不因提前而提前。
- 12/3 逾期完成（当前 due=12/1）→ 下次 = 1/1。
- 当前 due 仍为 10/1，12/3 才完成 → `max(10/1, 12/3) = 12/3` → 下次 = 1/1；中间的 11 月与 12 月按一次完成处理，不逐次补发。

边界规则：

- 完成日期只能是今天或过去，不能是未来。
- 第一类任务的补录日期不得早于 `last_completed_at`，避免周期倒挂。
- 撤销只支持最近一次完成，并删除对应历史记录。
- 编辑时，修改排期规则会重算 `due_date`；仅修改名称/图标/分类/标签/提醒不会改变到期日。
- 创建或更新时若显式传入 `due_date`，以显式值为准并覆盖自动计算结果，同时重置 `notified`；同一请求里同时出现排期变更与 `due_date` 时，`due_date` 优先级最高。

### 4.3 固定周期预设与 cron

`recurrence` 使用带 `type` 的结构化对象：

```json
{ "type": "after_completion", "interval_days": 90 }
```

```json
{ "type": "fixed", "preset": "every_n_days", "start_date": "2026-12-01", "interval_days": 30 }
{ "type": "fixed", "preset": "weekly", "weekdays": [1, 4] }
{ "type": "fixed", "preset": "monthly", "day_of_month": 1 }
{ "type": "fixed", "preset": "yearly", "month": 2, "day": 29 }
{ "type": "fixed", "cron": "0 0 1 * *" }
```

| 预设 | 参数 | 边界规则 |
|---|---|---|
| 每 N 天 | `start_date`、`interval_days` | 从起始日按天累加，起始日当天算第一个排期 |
| 每周几 | `weekdays`（1=周一 … 7=周日） | 多个星期都生效 |
| 每月第 X 天 | `day_of_month`（1–31） | 当月没有该日时取当月最后一天（2 月取 28/29） |
| 每年某月某日 | `month`、`day` | 2/29 在平年取 2/28 |
| 高级 cron | 5 段表达式 | 只使用日期部分，时分字段仅做语法校验；按 HA 本地时区计算日期 |

- 恰好指定 `preset` 或 `cron` 其中之一，服务端用 voluptuous 严格校验。
- 创建时取"今天是候选日则今天，否则之后第一个"；完成后取"严格晚于参考日期的第一个排期"。
- `croniter` 作为依赖写入 `manifest.json` 并锁定版本。

### 4.4 日期与状态语义

- `days_until_due = due_date - today`：
  - `> 0`：还有 N 天
  - `= 0`：今日到期（不算逾期）
  - `< 0`：逾期 N 天
- 每任务 sensor 的状态直接等于 `days_until_due`（整数，单位"天"）。
- 实体在每天 00:00、任务变更、检查时刻更新；事件只在检查时刻和任务变更后判定。

### 4.5 事件去重与补偿

- 事件按"周期 + 偏移"去重：周期键为当前 `due_date`，偏移键为 `before:n` / `due` / `overdue:n`。
- **提前提醒** `before:n`：`days_until_due == n` 时，当天内首次判定满足即触发一次；跨天不补发。
- **到期** `due`：`days_until_due == 0` 时，当天内首次判定满足即触发一次；跨天不补发。
- **逾期** `overdue:n`：`days_overdue >= n` 时适用。每次判定最多发一条逾期事件，使用实际逾期天数，并把所有已适用但未记录的偏移一次标记为已发，避免离线后补发多条造成轰炸。该折叠行为在正常每日检查与启动补偿中一致。
- 全局设置"启动补偿逾期事件"默认开启；关闭后重启只更新状态、不补发逾期事件。
- `due_date` 变化（完成、编辑、显式覆盖）时，`notified` 重置到新周期。

### 4.6 全局配置

通过 config flow / options flow 配置，单实例、仅 UI：

| 配置 | 默认值 | 说明 |
|---|---|---|
| 每日检查时刻 | `09:00` | 到期/提醒/逾期事件判定时刻 |
| 默认提前提醒 | `[7, 1]` | 每个任务未单独配置时使用 |
| 默认逾期提醒 | `[1]` | 同上 |
| 历史保留条数 | `0`（不限） | 超过后裁剪最旧记录，统计基于保留部分 |
| 启动补偿逾期事件 | 开 | 见 4.5 |

## 5. 后端设计

### 5.1 实体

集成创建单个设备「周期任务」，实体如下：

| 实体 | 状态 | 关键属性 |
|---|---|---|
| 每任务一个 `sensor` | `days_until_due`（整数，单位"天"） | `task_id`、`due_date`、`status`（ok/due_today/overdue）、周期摘要、`category`、`tags`、`last_completed_at` |
| `sensor.chore_overdue_count` | 逾期任务数 | 逾期任务列表 `[{id, name, days_overdue}]` |
| `sensor.chore_next_due` | 最近到期时刻（timestamp） | `task_id`、`name`、`days_until_due` |

- `sensor.chore_next_due` 的状态为最近到期日的本地 00:00 时间戳，`device_class` 为 `timestamp`；无任务时为 `unknown`。
- 每任务 sensor：`unique_id = task_id`，实体名随任务名变化，`entity_id` 在建任务时生成后保持不变；图标使用任务配置的 MDI 图标。
- 实体只读，以 coordinator 快照为唯一数据源；任务删除时清理实体注册项。

### 5.2 调度

- 00:00 定时器：刷新所有 sensor 的剩余天数（跨天翻转）。
- 检查时刻（默认 09:00）定时器：执行事件判定。
- 任务增删改、完成后立即刷新并补判一次（带去重）。
- 使用 `async_track_time_change` 注册两个本地时间定时器，配置变更时重注册。

### 5.3 事件

通过 `hass.bus.async_fire` 发出：

| 事件 | 触发时机 | 额外数据 |
|---|---|---|
| `ha_chore_task_due` | 到期当天检查时刻 | 公共字段 |
| `ha_chore_task_reminder` | 提前 n 天当天检查时刻 | `days_before` |
| `ha_chore_task_overdue` | 逾期达到 n 天 | `days_overdue` |
| `ha_chore_task_completed` | 完成或补录完成 | `completed_at`、`due_date`、`deviation_days`、`retroactive` |

公共字段：`task_id`、`name`、`category`、`tags`、`due_date`、`entity_id`。

### 5.4 服务

域 `ha_chore`，全部 `supports_response=True`。创建/更新/完成/撤销返回 `{"task": {...}}`，删除返回 `{"deleted": task_id}`：

| 服务 | 参数 |
|---|---|
| `ha_chore.create` | `name`、`icon?`、`category?`、`tags?`、`recurrence`、`last_completed_at?`、`due_date?`、`reminders?` |
| `ha_chore.update` | `task_id` + 任意可改字段（含显式 `due_date`） |
| `ha_chore.delete` | `task_id` |
| `ha_chore.complete` | `task_id`、`completed_at?`（补录日期） |
| `ha_chore.undo_complete` | `task_id` |

`recurrence` 使用与存储一致的结构化对象；不接受拼接字符串。

示例：

```yaml
service: ha_chore.create
data:
  name: 换净水器滤芯
  icon: mdi:water-filter
  category: 家居维护
  tags: [耗材]
  recurrence:
    type: after_completion
    interval_days: 90
  last_completed_at: "2026-09-21"
  reminders:
    before_days: [7, 1]
    overdue_days: [1]
```

### 5.5 WebSocket API

命名空间 `ha_chore/`，供卡片使用：

| 命令 | 说明 |
|---|---|
| `ha_chore/subscribe` | 订阅快照；连接时推一次，之后任何变更推送新快照 |
| `ha_chore/create` / `update` / `delete` | CRUD，返回任务快照 |
| `ha_chore/complete` / `undo_complete` | 完成与撤销 |
| `ha_chore/suggest_icon` | 根据任务名称返回推荐图标 |
| `ha_chore/preview_complete` | 计算指定完成日期对应的下次到期日 |
| `ha_chore/preview_schedule` | 表单预览：根据草稿周期（可选上次完成日期）计算下次到期日 |
| `ha_chore/get` | 任务详情：统计 + 分页历史 |

- 快照只包含列表所需字段（含 `days_until_due`、`status`、`recurrence_summary`），不包含完整历史。
- `ha_chore/get` 参数：`task_id`、`history_offset`、`history_limit`（默认 20）；返回 `task`、`stats`、`history`、`history_total`。
- 参数用 voluptuous 校验；错误返回 `code` + 中文 `message`，卡片以 toast 展示。
- 所有已登录用户可操作，不额外限制管理员；订阅在连接断开时自动清理。
- 多标签页/多设备通过快照同步；打开中的详情在检测到任务变化时重新拉取。

### 5.6 卡片自动加载

- `frontend.py` 通过 `async_register_static_paths` 提供 `www/ha-chore-card.js`。
- 通过 `add_extra_js_url` 自动注入，URL 带集成版本参数避免缓存。
- 卡片自定义元素：`ha-chore-card`、`ha-chore-card-editor`。
- 升级集成即升级卡片，无需单独安装前端资源。

### 5.7 异常处理与兼容

- Store 损坏：重命名为 `.corrupt-<时间戳>`，空数据启动，发持久通知。
- cron 或参数非法：服务端校验失败，不落库，返回可读错误。
- 结构变更走 schema 迁移，未知字段保留，避免降级丢数据。
- `manifest.json`：`iot_class` 为 `calculated`，依赖 `croniter`；`dependencies` 包含 `http`、`websocket_api`、`frontend`。
- 最低 HA 版本 2024.7.0（使用 `async_register_static_paths`），CI 以最新稳定版为测试基准。

### 5.8 自动化蓝图

- 随仓库提供 `blueprints/automation/ha_chore/notify.yaml`，用户通过 README 中的导入地址或手动复制到 HA 蓝图目录使用。
- 一个蓝图同时监听三个事件触发器：`ha_chore_task_due`、`ha_chore_task_reminder`、`ha_chore_task_overdue`。
- 可配置输入：通知服务（如 `notify.notify`）、标题、消息模板、是否启用提前提醒、是否启用逾期提醒。
- 默认消息模板使用 `trigger.event.data`，包含任务名、到期日、提前/逾期天数。
- 蓝图只负责通知，不写回任务状态。

## 6. 卡片 UI

### 6.1 列表

- 紧凑单行列表，标题右侧显示摘要：有逾期时为「逾期 X · 今日 Y」，无逾期时为「今日 Y · 7 天内 Z」。
- 筛选 chips：全部 / 逾期 / 今日 / 7 天内，其后是分类与标签；单选、横向滚动，默认全部。
  - **逾期**：`days_until_due < 0`。
  - **今日**：`days_until_due == 0`。
  - **7 天内**：`0 <= days_until_due <= 6`（含今天）。
  - **分类/标签**：点击某个分类或标签 chip 后只显示匹配任务；再次点击取消。
- 排序：逾期任务按逾期天数降序在前；未逾期按到期日升序；完全同日按创建时间。
- 逾期行：左侧红色竖条 + 浅红底 + 红色状态文字；正常行中性底色。
- 每行内容：图标、名称、状态（逾期 N 天 / 今日到期 / 还有 N 天）、分类；右侧「完成」按钮。
- 「完成」是独立热区，不触发行详情；行的其他区域打开详情。

### 6.2 完成确认

- 简洁确认弹窗：任务名、逾期状态、完成日期（默认今天）、"完成后下次到期"预览。
- 点击"更改"展开日期选择，只能选今天或过去日期。
- 确认后更新任务、重排列表并弹 toast。

### 6.3 详情弹窗

- 头部：图标、名称、分类、周期摘要。
- 下次到期条：日期 + 剩余/逾期天数。
- 指标四宫格：已完成次数、按时率、平均偏差、当前连续按时。
- 次级指标行：最长逾期、平均实际间隔、最近完成。
- 历史时间线：最近 5 条，展示完成日期、偏差、原定日期；补录记录加标记。
- "查看全部"：同一弹窗内分页展开，每页 20 条，可加载更多。
- 撤销：最近一条历史右侧提供「撤销」，仅支持最近一次完成。
- 底部：编辑、删除。

### 6.4 新建与编辑表单

- 入口：列表右下角悬浮「+」。
- 单页表单，字段自上而下：
  1. 图标 + 名称：图标默认按名称推荐，点击打开 HA 原生 `<ha-icon-picker>`。
  2. 分类 / 标签：分类可输入新建，标签为可增删 chips。
  3. 周期：分段控件切换「按完成时间循环 / 固定日期」。
     - 第一类：每 N 天 + 上次完成日期（默认今天）+ 自动计算的下次到期预览。
     - 第二类：预设 chips（每 N 天/每周/每月/每年/高级 cron）+ 参数 + 下次到期预览。
  4. 提醒：提前 n 天 / 逾期 n 天的 chips，可增删；留空继承全局默认。
- 底部：取消、保存。
- 编辑复用同一表单并预填；修改排期重算到期日，也可直接覆盖「下次到期日」。

### 6.5 删除确认

- 二次确认弹窗，明确提示完成历史与统计会一并删除且不可恢复。
- 确认按钮使用错误色。

### 6.6 图标推荐

- 内置中文关键词 → MDI 图标映射表，覆盖常见家务、家居维护、财务、健康等。
- 按任务名称做子串匹配；多个命中时取最长关键词；无命中时从精选图标池随机。
- 推荐结果仅作为默认值，用户可在 HA 原生图标选择器中修改。
- 若 `<ha-icon-picker>` 在目标 HA 版本不可用，回退到简易 MDI 搜索框。

### 6.7 交互与外观

- WS 订阅实时刷新，多端/多标签页同步。
- 颜色全部使用 HA CSS 变量，自动适配明暗主题。
- 响应式：侧栏约 300px 宽可用；手机单列。
- 加载骨架、空状态（"还没有任务，点击 + 创建"）、错误 toast。
- 卡片配置（提供可视化配置编辑器）：
  - `title`：标题，默认「周期任务」。
  - `default_filter`：`all` / `overdue` / `today` / `week`，默认 `all`。
  - `show_summary`：是否显示标题右侧摘要，默认 `true`。
  - `compact`：隐藏每行分类文字并压缩行高，默认 `false`。
- 文案中文优先，预留英文翻译。

## 7. 统计口径

| 指标 | 定义 | 无数据时 |
|---|---|---|
| 已完成次数 | 历史记录条数（补录也算） | `0` |
| 按时率 | `completed_at <= due_date_at_completion` 的占比 | `—` |
| 平均偏差 | `deviation_days` 的平均值；负数为提前、正数为逾期、0 为准时 | `—` |
| 当前连续按时 | 从最近一条往前数，连续按时完成的最大条数 | `—` |
| 最长逾期 | 历史中最大的 `deviation_days` | `—` |
| 平均实际间隔 | 相邻完成日期之间天数的平均值 | `—` |
| 最近完成 | 最新一条完成日期 | `—` |

- 第一类任务创建时填写的"上次完成日期"只作基线，不计入完成次数与统计。
- 统计由历史记录实时推导，撤销后自动回退，不维护独立计数器。
- 平均偏差保留 1 位小数，其余整数展示。
- 设置历史保留条数后，统计基于保留部分，README 中注明。

## 8. 测试策略

**后端**

- `schedule.py`：表驱动覆盖两类任务、每 N 天、每周、每月 31 号与 2 月、每年 2/29、cron；完成/补录/撤销的重算。
- coordinator：事件去重、同日多次变更、启动补偿折叠、跨天与 DST 边界。
- store：schema 迁移、损坏文件恢复。
- services / WebSocket：参数校验、错误码、返回结构。
- 实体：每任务 sensor 的状态与属性、汇总 sensor、删除时实体清理。
- 集成：`pytest-homeassistant-custom-component` 覆盖 config flow、setup/unload。

**前端**

- Vitest + `@open-wc/testing`（happy-dom），mock WebSocket：
  - 排序与筛选
  - 完成确认与补录日期
  - 表单校验（周期参数、cron）
  - 图标推荐（命中关键词 / 随机兜底）
  - 空状态、错误 toast、订阅更新

**手工验证**

- HA 开发容器真实安装，验证明暗主题、侧栏与手机宽度、卡片自动加载、多标签页同步。

**CI**

- GitHub Actions：ruff + pytest + 前端 build/test + HACS 校验。

## 9. 交付里程碑

| 阶段 | 交付物 | 验收标准 |
|---|---|---|
| M1 核心领域层 | `models / store / schedule / manager` + 单元测试 | 两类任务的全部时间规则测试通过 |
| M2 HA 集成层 | config flow、coordinator、实体、服务、事件、WS API | 能在 HA 中创建任务，实体状态正确，事件按规则触发 |
| M3 卡片 | 列表、详情、表单、确认弹窗、WS 客户端 | 卡片内完成完整增删改查，多端实时同步 |
| M4 分发与自动化 | 蓝图、HACS 配置、README、CI、手工验证 | HACS 可安装，集成自动加载卡片，蓝图可用 |

## 10. 风险与应对

| 风险 | 应对 |
|---|---|
| `ha-icon-picker` 是 HA 内部组件，跨版本可能变化 | 运行时做存在性判断，缺失时回退到简易 MDI 搜索框 |
| `croniter` 与 HA 依赖冲突 | 写入 `manifest.json` 并锁定兼容版本 |
| 前端资源缓存 | 静态资源 URL 带集成版本号 |
| 时区/DST | 只处理本地日期，不存 UTC 时间戳，测试覆盖跨日边界 |
| Store 体积增长 | 历史默认全量保留，提供保留条数选项 |
| 多客户端并发写 | `manager` 内串行化，WS 与服务共用入口 |

## 11. 第一版不做

- 暂停/启用、跳过本次
- 多用户负责人与权限控制
- 内置通知渠道（只发事件，由自动化或蓝图负责）
- 日历实体、热力图等图表
- 导入/导出、批量操作、全局搜索
- 完整多语言翻译（先中文与英文）

<p align="center">
  <img src="docs/images/logo.png" width="160" alt="周期任务 logo">
</p>

# 周期任务（ha-chore）

Home Assistant 自定义集成：记录与展示周期性家务、维护与缴费任务，附带可增删改查的 Lovelace 卡片。

最低支持 Home Assistant **2026.10.0**（开发与测试基线为 2026.10.4）。

## 功能

- 两种周期：
  - **按完成时间循环**：下次到期 = 实际完成日期 + 间隔天数（清洁、换滤芯等）。
  - **固定排期**：每 N 天 / 每周 / 每月 / 每年 / 高级 cron，完成不会移动排期（缴费、还款等）。
- 每天在全局检查时刻计算状态，发出到期、提前提醒、逾期提醒事件。
- 每任务一个 `sensor`，另有逾期数量与最近到期聚合传感器。
- 服务与 WebSocket API 支持完整 CRUD、补录完成、撤销完成。
- 卡片：逾期优先排序并高亮、完成二次确认、详情统计与时间线、筛选与分类/标签。

## 安装

### HACS（推荐）

1. HACS → 集成 → 右上角菜单 → 自定义仓库。
2. 填入本仓库地址，类别选择「集成」。
3. 安装后重启 Home Assistant。
4. 设置 → 设备与服务 → 添加集成 → 搜索「周期任务」。

### 手动安装

把 `custom_components/ha_chore` 复制到 Home Assistant 配置目录，重启后添加集成。

## 卡片

集成加载时会自动注册并加载前端资源，无需在「资源」中手工添加。添加卡片：

```yaml
type: custom:ha-chore-card
title: 家务
default_filter: all   # all / overdue / today / week
show_summary: true
compact: false        # 隐藏分类文字并压缩行高
```

卡片操作：

- 点击「＋」新建任务；名称输入后可自动推荐图标，也可从 HA 图标库选择。
- 点击行内「✓」打开完成确认，可选择补录日期并预览下次到期。
- 点击行主体打开详情：完成次数、按时率、平均偏差、连续按时、最长逾期、平均间隔与分页历史，可撤销最近一次完成。
- 详情内可编辑或删除任务（删除需二次确认）。
- 顶部筛选：全部 / 逾期 / 今日 / 7 天内；分类与标签以 chips 过滤。

## 实体

| 实体 | 说明 |
|---|---|
| `sensor.<task>` | 每个任务的剩余天数（`days_until_due`），负数表示逾期 |
| `sensor.chore_overdue_count` | 当前逾期任务数 |
| `sensor.chore_next_due` | 最近一个到期日（timestamp） |

## 服务

| 服务 | 说明 |
|---|---|
| `ha_chore.create` | 创建任务 |
| `ha_chore.update` | 更新任务 |
| `ha_chore.delete` | 删除任务 |
| `ha_chore.complete` | 完成（可传 `completed_at` 补录） |
| `ha_chore.undo_complete` | 撤销最近一次完成 |

撤销语义：撤销最近一次完成会恢复该次完成之前的到期日与完成日期，并删除对应历史记录。撤销后任务可能重新处于到期或逾期状态，后续每日检查会再次触发相应事件。

## 事件

| 事件 | 触发时机 |
|---|---|
| `ha_chore_task_due` | 任务当天到期 |
| `ha_chore_task_reminder` | 距到期 N 天（按任务或全局提醒配置） |
| `ha_chore_task_overdue` | 逾期 N 天；同一天多个阈值合并为一次 |
| `ha_chore_task_completed` | 任务完成 |

### 通知蓝图

自定义集成中的蓝图不会被 Home Assistant 自动发现，需要手动导入。蓝图文件位于
`custom_components/ha_chore/blueprints/automation/ha_chore/notify.yaml`。

- 导入：打开
  [My Home Assistant 蓝图导入](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fraw.githubusercontent.com%2Fmypal%2Fha-chore%2Fmain%2Fcustom_components%2Fha_chore%2Fblueprints%2Fautomation%2Fha_chore%2Fnotify.yaml)
  并按提示确认。
- 手动：复制到 `<config>/blueprints/automation/ha_chore/notify.yaml`，重启后即可在自动化中使用。

## 选项

设置 → 设备与服务 → 周期任务 → 配置：

| 选项 | 默认值 | 说明 |
|---|---|---|
| 每日检查时刻 | `09:00` | 每天在该时刻计算到期、提醒与逾期事件 |
| 默认提前提醒天数 | `7,1` | 到期前 7 天与 1 天提醒；任务单独配置时以任务为准 |
| 默认逾期提醒天数 | `1` | 逾期 1 天提醒；任务单独配置时以任务为准 |
| 历史保留条数 | `0` | `0` 表示不限；限制后统计仅基于保留的历史记录 |
| 启动时补偿逾期事件 | 开启 | 启动时补发符合阈值的逾期事件 |

## 开发

需要 Python 3.14 与 Node 20。

```bash
python -m pip install -r requirements_test.txt
python -m pytest -q
ruff check custom_components tests

cd frontend
npm ci
npm test
npm run typecheck
npm run build
```

测试基线为 Home Assistant 2026.10.4（由 `pytest-homeassistant-custom-component` 锁定）。

构建产物 `custom_components/ha_chore/www/ha-chore-card.js` 需要随源码一起提交，集成加载后卡片可直接使用。

"""周期任务集成的常量。"""

DOMAIN = "ha_chore"
VERSION = "0.1.1"

STORAGE_KEY = "ha_chore.tasks"
STORAGE_VERSION = 1

FRONTEND_URL = "/ha_chore_frontend/ha-chore-card.js"

# 内部信号：协调器数据变化后广播，供 WS 订阅在 reload 后仍能取到最新协调器。
SIGNAL_UPDATED = "ha_chore_updated"

CONF_CHECK_TIME = "check_time"
CONF_DEFAULT_BEFORE_DAYS = "default_before_days"
CONF_DEFAULT_OVERDUE_DAYS = "default_overdue_days"
CONF_HISTORY_LIMIT = "history_limit"
CONF_STARTUP_CATCH_UP = "startup_catch_up"

DEFAULT_CHECK_TIME = "09:00"
DEFAULT_BEFORE_DAYS = "7,1"
DEFAULT_OVERDUE_DAYS = "1"
DEFAULT_HISTORY_LIMIT = 0
DEFAULT_STARTUP_CATCH_UP = True

DEFAULT_OPTIONS = {
    CONF_CHECK_TIME: DEFAULT_CHECK_TIME,
    CONF_DEFAULT_BEFORE_DAYS: DEFAULT_BEFORE_DAYS,
    CONF_DEFAULT_OVERDUE_DAYS: DEFAULT_OVERDUE_DAYS,
    CONF_HISTORY_LIMIT: DEFAULT_HISTORY_LIMIT,
    CONF_STARTUP_CATCH_UP: DEFAULT_STARTUP_CATCH_UP,
}

EVENT_DUE = "ha_chore_task_due"
EVENT_REMINDER = "ha_chore_task_reminder"
EVENT_OVERDUE = "ha_chore_task_overdue"
EVENT_COMPLETED = "ha_chore_task_completed"

SERVICE_CREATE = "create"
SERVICE_UPDATE = "update"
SERVICE_DELETE = "delete"
SERVICE_COMPLETE = "complete"
SERVICE_UNDO_COMPLETE = "undo_complete"

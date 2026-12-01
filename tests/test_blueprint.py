"""自动化蓝图的静态结构测试。"""

from pathlib import Path

import yaml

ROOT = Path(__file__).parents[1]
BLUEPRINT = (
    ROOT
    / "custom_components"
    / "ha_chore"
    / "blueprints"
    / "automation"
    / "ha_chore"
    / "notify.yaml"
)


class BlueprintLoader(yaml.SafeLoader):
    """支持解析 Home Assistant 自定义 !input 标签的 YAML 加载器。"""


def _construct_input(loader: BlueprintLoader, node: yaml.Node) -> str:
    """将 !input 标签解析为输入的变量名，便于做结构断言。"""
    return loader.construct_scalar(node)


BlueprintLoader.add_constructor("!input", _construct_input)


def test_blueprint_structure():
    """蓝图应声明自动化域、通知服务输入与三类事件触发器。"""
    data = yaml.load(BLUEPRINT.read_text(encoding="utf-8"), Loader=BlueprintLoader)
    assert data["blueprint"]["domain"] == "automation"
    assert "notify_service" in data["blueprint"]["input"]
    event_types = {trigger["event_type"] for trigger in data["trigger"]}
    assert event_types == {
        "ha_chore_task_due",
        "ha_chore_task_reminder",
        "ha_chore_task_overdue",
    }
    assert data["action"]

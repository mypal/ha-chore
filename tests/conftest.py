import sys
import types
from pathlib import Path

import pytest

# 测试环境未安装 hass_frontend 包，而集成 manifest 依赖 frontend 组件，
# frontend 组件初始化时会导入 hass_frontend 并调用 where() 获取前端资源目录。
# 在模块导入阶段注入最小桩，确保全量运行与子集运行行为一致。
if "hass_frontend" not in sys.modules:
    _hass_frontend = types.ModuleType("hass_frontend")
    _hass_frontend.where = lambda: Path(__file__).parent
    sys.modules["hass_frontend"] = _hass_frontend

pytest_plugins = "pytest_homeassistant_custom_component"


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    yield

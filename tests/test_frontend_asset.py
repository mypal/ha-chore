"""校验卡片构建产物已提交且包含关键元素。"""
from pathlib import Path

ASSET = (
    Path(__file__).resolve().parents[1]
    / "custom_components"
    / "ha_chore"
    / "www"
    / "ha-chore-card.js"
)


def test_frontend_asset_is_committed():
    assert ASSET.is_file(), "缺少构建产物，请运行 cd frontend && npm run build"
    content = ASSET.read_text(encoding="utf-8")
    assert len(content) > 1000
    assert "ha-chore-card" in content
    assert "ha-chore-card-editor" in content
    assert "ha_chore/subscribe" in content

import json
from pathlib import Path

ROOT = Path(__file__).parents[1]
MANIFEST_PATH = ROOT / "custom_components" / "ha_chore" / "manifest.json"


def test_manifest_declares_domain_and_version():
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    assert manifest["domain"] == "ha_chore"
    assert manifest["version"] == "0.1.2"
    assert manifest["config_flow"] is True
    assert manifest["iot_class"] == "calculated"
    assert any(requirement.startswith("croniter") for requirement in manifest["requirements"])


def test_package_directories_exist():
    package = ROOT / "custom_components" / "ha_chore"
    assert (package / "__init__.py").is_file()
    assert (package / "www").is_dir()

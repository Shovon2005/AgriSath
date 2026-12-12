"""
User-managed farm scenarios.

Scenarios are stored in a JSON file (Config.SCENARIOS_PATH). The store is empty
until scenarios are created through the API; nothing is bundled with the code.
"""

import json
import re
from typing import Dict, Any, Optional
from agrisathi.config import Config
from agrisathi.core.exceptions import ValidationError
from agrisathi.core.validator import validate_farm_input
from agrisathi.utils.logger import get_logger

logger = get_logger("agrisathi.data.scenarios")

_SCENARIOS_CACHE: Optional[Dict[str, Any]] = None


def reload_farm_scenarios() -> Dict[str, Any]:
    """Reload scenarios from disk. A missing file means no scenarios yet."""
    global _SCENARIOS_CACHE
    path = Config.SCENARIOS_PATH
    _SCENARIOS_CACHE = {}
    if path.exists():
        try:
            with open(path, "r", encoding="utf-8") as f:
                _SCENARIOS_CACHE = json.load(f).get("scenarios", {})
        except (OSError, json.JSONDecodeError) as e:
            logger.warning("Could not read scenarios from %s: %s", path, e)
    return _SCENARIOS_CACHE


def get_farm_scenarios() -> Dict[str, Any]:
    """Retrieve all available farm scenarios."""
    global _SCENARIOS_CACHE
    if _SCENARIOS_CACHE is None:
        reload_farm_scenarios()
    return _SCENARIOS_CACHE


def get_scenario_parameters_map() -> Dict[str, Dict[str, Any]]:
    """Retrieve mapping of scenario keys to raw parameter dictionaries."""
    scenarios = get_farm_scenarios()
    return {
        key: sc.get("parameters", sc)
        for key, sc in scenarios.items()
    }


def get_farm_scenario(key: str) -> Optional[Dict[str, Any]]:
    """Retrieve a single farm scenario by its key."""
    scenarios = get_farm_scenarios()
    return scenarios.get(key.strip().lower())


def _persist_scenarios(scenarios: Dict[str, Any]):
    Config.SCENARIOS_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(Config.SCENARIOS_PATH, "w", encoding="utf-8") as f:
        json.dump({"scenarios": scenarios}, f, indent=2)


def save_farm_scenario(key: str, scenario_data: Dict[str, Any]) -> Dict[str, Any]:
    """Validate and save a farm scenario. Keys are lowercase alphanumerics, `_` or `-`."""
    global _SCENARIOS_CACHE
    if not isinstance(key, str) or not key.strip():
        raise ValidationError("Scenario key must be a non-empty string.")

    clean_key = key.strip().lower()
    if not re.match(r"^[a-z0-9_\-]+$", clean_key):
        raise ValidationError(
            f"Invalid scenario key '{clean_key}'. Key may only contain alphanumeric characters, underscores, and hyphens."
        )

    scenarios = get_farm_scenarios()

    raw_params = scenario_data.get("parameters") if isinstance(scenario_data.get("parameters"), dict) else scenario_data

    # Validate parameters to ensure valid agronomic ranges
    sanitized_params = validate_farm_input(raw_params, allow_defaults=True)

    clean_params = {k: v for k, v in sanitized_params.items() if not k.endswith("_label")}

    title = str(scenario_data.get("title") or clean_key.replace("_", " ").replace("-", " ").title()).strip()
    category = str(scenario_data.get("category") or "Custom").strip()

    entry = {
        "key": clean_key,
        "title": title,
        "category": category,
        "parameters": clean_params,
    }

    scenarios[clean_key] = entry
    _persist_scenarios(scenarios)
    _SCENARIOS_CACHE = scenarios
    return entry


def delete_farm_scenario(key: str) -> bool:
    """
    Dynamically remove a farm scenario from the persistent store.
    Returns True if removed, False if scenario did not exist.
    """
    global _SCENARIOS_CACHE
    clean_key = str(key or "").strip().lower()
    scenarios = get_farm_scenarios()

    if clean_key not in scenarios:
        return False

    del scenarios[clean_key]
    _persist_scenarios(scenarios)
    _SCENARIOS_CACHE = scenarios
    return True

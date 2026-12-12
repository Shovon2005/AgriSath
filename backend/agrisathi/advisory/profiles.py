"""
Agronomic knowledge base: crop profiles and rule thresholds.

Everything is read from the JSON files named in Config (crop profiles and agronomic
rules). There are no in-code defaults; a missing or malformed file raises
AdvisoryCalculationError.
"""

import json
from typing import Dict, Any, Optional, Tuple
from agrisathi.config import Config
from agrisathi.core.exceptions import AdvisoryCalculationError


# Dynamic caches
_RULES_CACHE: Optional[Dict[str, Any]] = None
_PROFILES_CACHE: Optional[Dict[str, Any]] = None


def _read_json(path) -> Dict[str, Any]:
    if not path.exists():
        raise AdvisoryCalculationError(f"Agronomic data file missing: {path}")
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except (OSError, json.JSONDecodeError) as e:
        raise AdvisoryCalculationError(f"Agronomic data file unreadable: {path} ({e})") from e


def _rule_section(name: str) -> Dict[str, Any]:
    rules = get_agronomic_rules()
    if name not in rules:
        raise AdvisoryCalculationError(f"Agronomic rules are missing the '{name}' section.")
    return rules[name]


def reload_agronomic_rules() -> Dict[str, Any]:
    """Reload agronomic rules from disk and refresh the module-level views."""
    global _RULES_CACHE
    _RULES_CACHE = _read_json(Config.AGRONOMIC_RULES_PATH)

    for target, section in (
        (SOIL_PROPERTIES, "soil_properties"),
        (FERTILIZER_CONVERSIONS, "fertilizer_conversions"),
        (ORGANIC_FERTILIZER_GUIDELINES, "organic_fertilizer_guidelines"),
    ):
        target.clear()
        target.update(_RULES_CACHE.get(section, {}))

    return _RULES_CACHE


def get_agronomic_rules() -> Dict[str, Any]:
    """Return the cached agronomic rules, loading them on first use."""
    if _RULES_CACHE is None:
        reload_agronomic_rules()
    return _RULES_CACHE


def update_agronomic_rules(new_rules: Dict[str, Any]) -> Dict[str, Any]:
    """Dynamically update agronomic rules and persist to configuration JSON."""
    global _RULES_CACHE
    current_rules = get_agronomic_rules()
    for section, values in new_rules.items():
        if isinstance(values, dict) and section in current_rules and isinstance(current_rules[section], dict):
            current_rules[section].update(values)
        else:
            current_rules[section] = values

    path = Config.AGRONOMIC_RULES_PATH
    with open(path, "w", encoding="utf-8") as f:
        json.dump(current_rules, f, indent=2)

    _RULES_CACHE = current_rules
    reload_agronomic_rules()
    return _RULES_CACHE


def get_soil_properties() -> Dict[str, Any]:
    return _rule_section("soil_properties")


def get_fertilizer_conversions() -> Dict[str, Any]:
    return _rule_section("fertilizer_conversions")


def get_organic_guidelines() -> Dict[str, Any]:
    return _rule_section("organic_fertilizer_guidelines")


def get_soil_thresholds() -> Dict[str, Any]:
    return _rule_section("soil_thresholds")


def get_irrigation_rules() -> Dict[str, Any]:
    return _rule_section("irrigation_rules")


def get_risk_rules() -> Dict[str, Any]:
    return _rule_section("environmental_risk_rules")


# Live views of the matching rule sections, refreshed by reload_agronomic_rules().
SOIL_PROPERTIES: Dict[str, Any] = {}
FERTILIZER_CONVERSIONS: Dict[str, Any] = {}
ORGANIC_FERTILIZER_GUIDELINES: Dict[str, Any] = {}

reload_agronomic_rules()


def reset_profiles_cache():
    """Reset cached crop profiles and agronomic rules."""
    global _PROFILES_CACHE, _RULES_CACHE
    _PROFILES_CACHE = None
    _RULES_CACHE = None
    reload_agronomic_rules()


def get_crop_profiles() -> Dict[str, Any]:
    """Return all crop profiles keyed by lowercase crop name."""
    global _PROFILES_CACHE
    if _PROFILES_CACHE is None:
        _PROFILES_CACHE = _read_json(Config.CROP_PROFILES_PATH)
    return _PROFILES_CACHE


def get_crop_profile(crop_name: Optional[str]) -> Dict[str, Any]:
    """Return the profile for a crop (case-insensitive). Raises if the crop is unknown."""
    key = str(crop_name or "").strip().lower()
    profiles = get_crop_profiles()
    if key not in profiles:
        raise AdvisoryCalculationError(f"No agronomic profile for crop '{crop_name}'.")
    return profiles[key]


def update_crop_profile(crop_name: str, profile_data: Dict[str, Any]) -> Dict[str, Any]:
    """Dynamically update or add a crop agronomic profile in storage."""
    global _PROFILES_CACHE
    profiles = get_crop_profiles()
    key = crop_name.strip().lower()
    profiles[key] = profile_data
    path = Config.CROP_PROFILES_PATH
    with open(path, "w", encoding="utf-8") as f:
        json.dump(profiles, f, indent=2)
    _PROFILES_CACHE = profiles
    return profile_data


def resolve_crop_profile(
    crop_name: Any = None,
    crop_profile: Any = None,
    default_crop: Optional[str] = "rice",
) -> Tuple[Optional[str], Optional[Dict[str, Any]]]:
    """Resolve polymorphic (crop_name, crop_profile) arguments into (name, profile)."""
    if isinstance(crop_name, dict) and crop_profile is None:
        crop_profile = crop_name
        crop_name = None
    elif isinstance(crop_profile, str):
        crop_name = crop_profile
        crop_profile = None

    if crop_profile is None:
        target = crop_name or default_crop
        if target:
            crop_profile = get_crop_profile(target)
    return crop_name, crop_profile


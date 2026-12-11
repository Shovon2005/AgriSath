"""Tests for Stage 6 conflict flagging and 6-stage workflow integration."""

from agrisathi.advisory.engine import run_full_pipeline


def test_six_stage_workflow_and_conflict_flagging():
    # Input designed to trigger water availability conflict + OOD pH warning
    raw_input = {
        "N": 90,
        "P": 42,
        "K": 43,
        "temperature": 23.0,
        "humidity": 82.0,
        "ph": 4.2,
        "rainfall": 40.0,
        "soil_moisture": 11.0,
        "soil_type": "Sandy",
        "sunlight_exposure": 9.0,
        "wind_speed": 10.0,
        "co2_concentration": 410.0,
        "organic_matter": 1.2,
        "irrigation_frequency": 3,
        "crop_density": 12.0,
        "pest_pressure": 35.0,
        "fertilizer_usage": 120.0,
        "growth_stage": "Vegetative",
        "urban_area_proximity": 10.0,
        "water_source_type": "Rainwater",
        "frost_risk": 5.0,
        "water_usage_efficiency": 1.5,
    }
    sanitized, prediction, advisory = run_full_pipeline(raw_input)

    assert "lime_explanation" in prediction
    assert "xai_caveats" in prediction
    assert "conflict_flags" in advisory
    assert "workflow_stages" in advisory
    assert len(advisory["workflow_stages"]) == 6
    codes = {f["code"] for f in advisory["conflict_flags"]}
    assert "WATER_AVAILABILITY_CONFLICT" in codes
    assert "INPUT_OOD_WARNING" in codes

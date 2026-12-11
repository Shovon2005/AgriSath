"""Tests for Stage 4b Smart Irrigation ML module and static-dataset caveats."""

from agrisathi.ml.modules.irrigation import train_and_benchmark_irrigation
from agrisathi.advisory.irrigation import calculate_irrigation_advisory, predict_irrigation_ml_need


def test_irrigation_ml_benchmark():
    pipeline, metrics, benchmark = train_and_benchmark_irrigation(save_artifacts=False)
    assert metrics["module"] == "smart_irrigation"
    assert len(benchmark) == 6
    assert "not a physically validated" in metrics["target_definition"]


def test_irrigation_advisory_includes_ml_and_caveat():
    farm = {
        "temperature": 28.0,
        "humidity": 65.0,
        "rainfall": 100.0,
        "soil_moisture": 22.0,
        "soil_type": "Loamy",
        "sunlight_exposure": 8.0,
        "wind_speed": 10.0,
        "growth_stage": "Vegetative",
        "water_source_type": "Canal",
        "crop_density": 12.0,
    }
    ml_res = predict_irrigation_ml_need(farm)
    assert ml_res["available"] is True
    assert ml_res["predicted_need"] in {"Low", "Moderate", "High"}

    adv = calculate_irrigation_advisory(farm, crop_name="rice")
    assert "ml_prediction" in adv
    assert "static tabular observations" in adv["caveat"]
    assert adv["contract"]["ml_irrigation_need"] in {"Low", "Moderate", "High"}

"""Tests for Stage 4c Fertilizer Recommendation ML module and calibration caveats."""

from agrisathi.ml.modules.fertilizer import train_and_benchmark_fertilizer
from agrisathi.advisory.fertilizer import calculate_fertilizer_guidance, predict_fertilizer_ml_usage


def test_fertilizer_ml_benchmark():
    pipeline, metrics, benchmark = train_and_benchmark_fertilizer(save_artifacts=False)
    assert metrics["module"] == "fertilizer_recommendation"
    assert len(benchmark) == 5
    assert "mae" in metrics and "rmse" in metrics and "r2" in metrics


def test_fertilizer_advisory_includes_ml_and_caveat():
    farm = {
        "N": 40,
        "P": 30,
        "K": 30,
        "ph": 6.4,
        "soil_moisture": 25.0,
        "soil_type": "Loamy",
        "organic_matter": 3.0,
        "temperature": 26.0,
        "humidity": 70.0,
        "rainfall": 120.0,
        "growth_stage": "Vegetative",
        "crop_density": 12.0,
        "pest_pressure": 25.0,
    }
    ml_res = predict_fertilizer_ml_usage(farm)
    assert ml_res["available"] is True
    assert ml_res["intensity_category"] in {"Low", "Moderate", "High"}

    adv = calculate_fertilizer_guidance(farm, crop_name="rice")
    assert "ml_prediction" in adv
    assert "field-calibrated" in adv["caveat"]
    assert adv["contract"]["ml_intensity_category"] in {"Low", "Moderate", "High"}

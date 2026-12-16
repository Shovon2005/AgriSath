"""Tests for Stage 3 Soil Assessment ML training, benchmarking, and advisory integration."""

from agrisathi.ml.modules.soil import train_and_benchmark_soil
from agrisathi.advisory.soil import assess_soil_health, predict_soil_ml_status


def test_soil_ml_benchmark_runs():
    pipeline, metrics, benchmark = train_and_benchmark_soil(save_artifacts=False)
    assert metrics["module"] == "soil_assessment"
    assert metrics["accuracy"] >= 0.85
    assert len(benchmark) == 8
    assert any(row["is_baseline"] for row in benchmark)


def test_soil_advisory_includes_ml_and_caveat():
    farm = {
        "N": 90,
        "P": 42,
        "K": 43,
        "ph": 6.5,
        "soil_moisture": 30.0,
        "soil_type": "Loamy",
        "organic_matter": 3.5,
    }
    ml_res = predict_soil_ml_status(farm)
    assert ml_res["available"] is True
    assert ml_res["predicted_class"] in {"Low", "Moderate", "Optimal"}

    report = assess_soil_health(farm)
    assert "ml_assessment" in report
    assert "caveat" in report
    assert "laboratory-grade" in report["caveat"]
    assert report["contract"]["status"] in {"Low", "Moderate", "Optimal"}

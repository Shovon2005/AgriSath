"""Tests for Stage 4a Crop Recommendation 7-model benchmark and caveat contract."""

from agrisathi.ml.modules.crop import train_and_benchmark_crop


def test_crop_7_model_benchmark():
    pipeline, metrics, benchmark = train_and_benchmark_crop(save_artifacts=False)
    assert metrics["module"] == "crop_recommendation"
    assert metrics["n_classes"] == 22
    assert metrics["accuracy"] >= 0.90
    assert len(benchmark) == 7
    names = {r["model_name"] for r in benchmark}
    assert {"DummyBaseline", "RandomForestClassifier", "HistGradientBoostingClassifier"} <= names
    assert "confusion_matrix" in metrics
    assert len(metrics["confusion_matrix"]) == 22

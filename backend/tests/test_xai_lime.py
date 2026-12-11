"""Tests for multi-module LIME explainability and local fidelity (Stage 5)."""

import joblib
from agrisathi.config import Config
from agrisathi.ml.dataset import load_module_dataset
from agrisathi.xai.lime_explainer import explain_module_lime


def test_lime_across_classification_and_regression_modules():
    for mod, path in [
        ("crop", Config.MODEL_PATH),
        ("soil", Config.SOIL_MODEL_PATH),
        ("fertilizer", Config.FERTILIZER_MODEL_PATH),
    ]:
        pipeline = joblib.load(path)
        X, _ = load_module_dataset(mod)
        sample = X.iloc[[0]]
        res = explain_module_lime(pipeline, sample, module=mod, top_k=5, num_samples=250)
        assert res["module"] == mod
        assert "local_fidelity_r2" in res
        assert "intercept" in res
        assert len(res["contributions"]) == 5

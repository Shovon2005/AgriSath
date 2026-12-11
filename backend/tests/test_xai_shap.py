"""Tests for multi-module SHAP explainability (Stage 5)."""

import joblib
from agrisathi.config import Config
from agrisathi.ml.dataset import load_module_dataset
from agrisathi.xai.shap_explainer import explain_module_shap


def test_shap_across_all_four_modules():
    module_paths = {
        "crop": Config.MODEL_PATH,
        "soil": Config.SOIL_MODEL_PATH,
        "irrigation": Config.IRRIGATION_MODEL_PATH,
        "fertilizer": Config.FERTILIZER_MODEL_PATH,
    }
    for mod, path in module_paths.items():
        pipeline = joblib.load(path)
        X, _ = load_module_dataset(mod)
        sample = X.iloc[[0]]
        res = explain_module_shap(pipeline, sample, module=mod, top_k=5, background_samples=30)
        assert res["module"] == mod
        assert res["background_samples"] == 30
        assert "base_value" in res
        assert len(res["contributions"]) == 5

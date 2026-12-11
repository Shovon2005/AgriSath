"""Tests for XAI perturbation and repeated-run stability checks (Stage 5)."""

import joblib
from agrisathi.config import Config
from agrisathi.ml.dataset import load_module_dataset
from agrisathi.xai.stability import evaluate_xai_stability
from agrisathi.xai.facade import explain_module_full


def test_xai_stability_and_contract_facade():
    pipeline = joblib.load(Config.MODEL_PATH)
    X, y = load_module_dataset("crop")
    sample = X.iloc[[0]]
    target = str(y.iloc[0])

    shap_stab = evaluate_xai_stability(
        pipeline, sample, module="crop", method="SHAP", target_label=target, top_k=5, n_perturbations=2
    )
    assert 0.0 <= shap_stab["top_k_jaccard"] <= 1.0
    assert -1.0 <= shap_stab["rank_correlation"] <= 1.0

    contract = explain_module_full(
        pipeline, sample, module="crop", target_label=target, top_k=5, include_stability=True
    )
    assert contract.lime_explanation is not None
    assert contract.stability is not None
    assert len(contract.caveats) >= 3

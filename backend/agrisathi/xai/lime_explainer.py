"""
Multi-module LIME Explainability Engine (Paper Section III.G & IV).
Uses LimeTabularExplainer trained strictly on the training split (no test leakage)
and reports locality-weighted fidelity (R^2), intercept, and local prediction.
"""

from typing import Dict, Any, List, Optional
import numpy as np
import pandas as pd
from lime.lime_tabular import LimeTabularExplainer

from agrisathi.ml.dataset import load_module_dataset
from agrisathi.ml.preprocessing import leakage_free_split
from agrisathi.xai.shap_explainer import canonicalize_module_df, clean_feature_label
from agrisathi.utils.logger import get_logger

logger = get_logger("agrisathi.xai.lime")

_LIME_CACHE: Dict[str, Any] = {}


def reset_lime_cache():
    """Clear cached LIME explainers."""
    _LIME_CACHE.clear()


def _get_lime_explainer(
    pipeline: Any,
    module: str,
    mode: str,
    random_state: int = 42,
):
    """Build or retrieve cached LimeTabularExplainer fitted strictly on X_train."""
    model_id = id(pipeline)
    cache_key = f"{module}_{mode}_{model_id}"
    if cache_key in _LIME_CACHE:
        return _LIME_CACHE[cache_key]

    X, y = load_module_dataset(module)
    stratify = mode == "classification"
    X_train, _, _, _, _, _ = leakage_free_split(
        X, y, test_size=0.20, stratify=stratify, random_state=random_state
    )

    preprocessor = pipeline.named_steps["preprocessor"]
    Xt_train = preprocessor.transform(canonicalize_module_df(X_train))
    feature_names = [str(f) for f in preprocessor.get_feature_names_out()]

    class_names = None
    if mode == "classification":
        model_step = pipeline.named_steps["model"]
        class_names = [str(c) for c in getattr(model_step, "classes_", [])]

    explainer = LimeTabularExplainer(
        training_data=np.asarray(Xt_train, dtype=float),
        feature_names=feature_names,
        class_names=class_names,
        mode=mode,
        discretize_continuous=True,
        random_state=random_state,
    )
    _LIME_CACHE[cache_key] = (explainer, feature_names)
    return explainer, feature_names


def explain_module_lime(
    pipeline: Any,
    input_df: pd.DataFrame,
    module: str,
    target_label: Optional[str] = None,
    top_k: int = 6,
    num_samples: int = 500,
    random_state: int = 42,
) -> Dict[str, Any]:
    """
    Compute LIME local explanation for a single input across any of the 4 modules.
    Returns contributions, local_prediction, intercept, and local_fidelity_r2.
    """
    preprocessor = pipeline.named_steps["preprocessor"]
    model_step = pipeline.named_steps["model"]
    mode = "classification" if hasattr(model_step, "predict_proba") else "regression"

    explainer, feature_names = _get_lime_explainer(
        pipeline=pipeline, module=module, mode=mode, random_state=random_state
    )

    Xt_instance = np.asarray(preprocessor.transform(canonicalize_module_df(input_df))[0], dtype=float)

    if mode == "classification":
        classes = [str(c) for c in model_step.classes_]
        label_idx = classes.index(str(target_label)) if target_label and str(target_label) in classes else 0
        exp = explainer.explain_instance(
            data_row=Xt_instance,
            predict_fn=model_step.predict_proba,
            labels=(label_idx,),
            num_features=top_k,
            num_samples=num_samples,
        )
        raw_pairs = exp.as_list(label=label_idx)
        local_pred = float(exp.local_pred[0]) if hasattr(exp, "local_pred") and len(exp.local_pred) else 0.0
        intercept = float(exp.intercept.get(label_idx, 0.0)) if isinstance(exp.intercept, dict) else 0.0
        resolved_label = classes[label_idx]
    else:
        exp = explainer.explain_instance(
            data_row=Xt_instance,
            predict_fn=model_step.predict,
            num_features=top_k,
            num_samples=num_samples,
        )
        raw_pairs = exp.as_list()
        local_pred = float(exp.local_pred[0]) if hasattr(exp, "local_pred") and len(exp.local_pred) else 0.0
        if isinstance(exp.intercept, dict):
            intercept = float(next(iter(exp.intercept.values()), 0.0))
        elif isinstance(exp.intercept, (list, np.ndarray)):
            intercept = float(exp.intercept[0])
        else:
            intercept = float(exp.intercept)
        resolved_label = "fertilizer_usage"

    local_r2 = round(float(getattr(exp, "score", 0.0)), 4)
    total_abs = sum(abs(w) for _, w in raw_pairs) or 1.0

    contributions: List[Dict[str, Any]] = []
    for rule_str, weight in raw_pairs:
        w = float(weight)
        # Extract base feature name from LIME rule string if possible
        matched_raw = next((fn for fn in feature_names if fn in rule_str), rule_str)
        contributions.append({
            "feature": clean_feature_label(matched_raw) if matched_raw != rule_str else rule_str,
            "rule": rule_str,
            "raw_name": matched_raw,
            "contribution": round(w, 4),
            "importance": round(abs(w), 4),
            "impact_percentage": round((abs(w) / total_abs) * 100.0, 2),
            "direction": "positive" if w >= 0 else "negative",
        })

    return {
        "module": module,
        "mode": mode,
        "target_label": resolved_label,
        "local_prediction": round(local_pred, 4),
        "intercept": round(intercept, 4),
        "local_fidelity_r2": local_r2,
        "num_samples": num_samples,
        "contributions": contributions,
    }

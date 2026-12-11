"""
Multi-module SHAP Explainability Engine (Paper Section III.G & IV).
Supports TreeExplainer, LinearExplainer, and Permutation/Kernel fallback across
Crop, Soil, Irrigation, and Fertilizer ML pipelines.
"""

from typing import Dict, Any, List, Optional
import numpy as np
import pandas as pd
import shap

from agrisathi.core.schemas import (
    FEATURE_MAP,
    CATEGORICAL_FEATURES,
    canonical_soil_type,
    canonical_growth_stage,
    canonical_water_source,
)
from agrisathi.ml.dataset import load_module_dataset
from agrisathi.utils.logger import get_logger

logger = get_logger("agrisathi.xai.shap")

_BACKGROUND_CACHE: Dict[str, pd.DataFrame] = {}


def clean_feature_label(raw_feature_name: str) -> str:
    """Format transformed pipeline feature name into readable label."""
    name = str(raw_feature_name).replace("numeric__", "").replace("categorical__", "")
    for cat in CATEGORICAL_FEATURES:
        if name.startswith(cat + "_"):
            val = name.replace(cat + "_", "")
            spec = FEATURE_MAP.get(cat)
            display = spec.display_name if spec else cat.replace("_", " ").title()
            return f"{display}: {val}"
    spec = FEATURE_MAP.get(name)
    if spec:
        return f"{spec.display_name} ({spec.unit})" if spec.unit else spec.display_name
    return name.replace("_", " ").title()


def canonicalize_module_df(df: pd.DataFrame) -> pd.DataFrame:
    """Ensure categorical columns in a dataframe use canonical string labels."""
    clean = df.copy()
    if "soil_type" in clean.columns:
        clean["soil_type"] = clean["soil_type"].apply(canonical_soil_type)
    if "growth_stage" in clean.columns:
        clean["growth_stage"] = clean["growth_stage"].apply(canonical_growth_stage)
    if "water_source_type" in clean.columns:
        clean["water_source_type"] = clean["water_source_type"].apply(canonical_water_source)
    return clean


def get_background_sample(module: str, max_samples: int = 100, random_state: int = 42) -> pd.DataFrame:
    """Load and cache reference background sample from training distribution."""
    key = f"{module}_{max_samples}"
    if key not in _BACKGROUND_CACHE:
        X, _ = load_module_dataset(module)
        n = min(max_samples, len(X))
        _BACKGROUND_CACHE[key] = X.sample(n=n, random_state=random_state).reset_index(drop=True)
    return _BACKGROUND_CACHE[key]


def explain_module_shap(
    pipeline: Any,
    input_df: pd.DataFrame,
    module: str,
    target_label: Optional[str] = None,
    top_k: int = 6,
    background_samples: int = 100,
) -> Dict[str, Any]:
    """
    Compute local SHAP contributions f(x) = phi_0 + sum(phi_i) for any of the 4 modules.
    Records explainer_type, background_samples, base_value (phi_0), and top_k features.
    """
    preprocessor = pipeline.named_steps["preprocessor"]
    model = pipeline.named_steps["model"]
    clean_df = canonicalize_module_df(input_df)
    Xt = preprocessor.transform(clean_df)
    feature_names = list(preprocessor.get_feature_names_out())

    bg_df = get_background_sample(module, max_samples=background_samples)
    bg_Xt = preprocessor.transform(canonicalize_module_df(bg_df))

    explainer_type = "TreeExplainer"
    try:
        if hasattr(model, "estimators_") or hasattr(model, "tree_") or "Forest" in type(model).__name__ or "Tree" in type(model).__name__:
            explainer = shap.TreeExplainer(model)
            explanation = explainer(Xt)
        elif hasattr(model, "coef_"):
            explainer_type = "LinearExplainer"
            explainer = shap.LinearExplainer(model, bg_Xt)
            explanation = explainer(Xt)
        else:
            explainer_type = "PermutationExplainer"
            pred_fn = model.predict_proba if hasattr(model, "predict_proba") else model.predict
            explainer = shap.Explainer(pred_fn, bg_Xt)
            explanation = explainer(Xt)
    except Exception as exc:
        logger.warning("Primary SHAP explainer failed for %s (%s); falling back to PermutationExplainer.", module, exc)
        explainer_type = "PermutationExplainer"
        pred_fn = model.predict_proba if hasattr(model, "predict_proba") else model.predict
        explainer = shap.Explainer(pred_fn, bg_Xt[:30])
        explanation = explainer(Xt)

    vals = np.asarray(explanation.values)
    base_vals = np.asarray(explanation.base_values)

    if vals.ndim == 3:
        classes = list(getattr(model, "classes_", []))
        class_idx = classes.index(target_label) if target_label in classes else 0
        shap_vals = vals[0, :, class_idx]
        base_val = float(base_vals[0, class_idx]) if base_vals.ndim == 2 else float(base_vals[class_idx])
    else:
        shap_vals = vals[0]
        base_val = float(base_vals[0]) if base_vals.ndim >= 1 else float(base_vals)

    abs_vals = np.abs(shap_vals)
    total_abs = float(np.sum(abs_vals)) or 1.0

    items: List[Dict[str, Any]] = []
    for raw_name, sv in zip(feature_names, shap_vals):
        sv_f = float(sv)
        items.append({
            "feature": clean_feature_label(raw_name),
            "raw_name": str(raw_name),
            "contribution": round(sv_f, 4),
            "shap_value": round(sv_f, 4),
            "importance": round(abs(sv_f), 4),
            "impact_percentage": round((abs(sv_f) / total_abs) * 100.0, 2),
            "direction": "positive" if sv_f >= 0 else "negative",
        })

    items.sort(key=lambda x: x["importance"], reverse=True)
    return {
        "module": module,
        "explainer_type": explainer_type,
        "background_samples": int(len(bg_df)),
        "base_value": round(base_val, 4),
        "predicted_sum": round(base_val + float(np.sum(shap_vals)), 4),
        "contributions": items[:top_k],
        "all_contributions": items,
    }

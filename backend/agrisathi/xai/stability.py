"""
XAI Stability & Consistency Evaluation (Paper Section V.D).
Measures top-k Jaccard similarity and Spearman rank correlation across:
1. Repeated runs (for stochastic explainers like LIME)
2. Nearby small input perturbations (for SHAP and LIME)
"""

from typing import Dict, Any, List, Optional
import numpy as np
import pandas as pd
from scipy.stats import spearmanr

from agrisathi.xai.shap_explainer import explain_module_shap
from agrisathi.xai.lime_explainer import explain_module_lime


def _jaccard_top_k(list_a: List[str], list_b: List[str], k: int = 5) -> float:
    set_a = set(list_a[:k])
    set_b = set(list_b[:k])
    if not set_a and not set_b:
        return 1.0
    union = set_a | set_b
    return round(len(set_a & set_b) / len(union), 4) if union else 0.0


def _rank_corr(weights_a: Dict[str, float], weights_b: Dict[str, float]) -> float:
    keys = sorted(set(weights_a.keys()) | set(weights_b.keys()))
    if len(keys) < 2:
        return 1.0
    vec_a = [weights_a.get(k, 0.0) for k in keys]
    vec_b = [weights_b.get(k, 0.0) for k in keys]
    if np.std(vec_a) == 0 or np.std(vec_b) == 0:
        return 1.0 if vec_a == vec_b else 0.0
    corr, _ = spearmanr(vec_a, vec_b)
    return round(float(0.0 if np.isnan(corr) else corr), 4)


def _perturb_numeric_df(df: pd.DataFrame, noise_scale: float = 0.02, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    perturbed = df.copy()
    for col in perturbed.select_dtypes(include=[np.number]).columns:
        val = float(perturbed[col].iloc[0])
        delta = abs(val) * noise_scale if val != 0 else noise_scale
        perturbed[col] = max(0.0, val + float(rng.normal(0.0, delta)))
    return perturbed


def evaluate_xai_stability(
    pipeline: Any,
    input_df: pd.DataFrame,
    module: str,
    method: str = "SHAP",
    target_label: Optional[str] = None,
    top_k: int = 5,
    n_perturbations: int = 3,
    noise_scale: float = 0.02,
) -> Dict[str, Any]:
    """
    Evaluate explanation stability across nearby perturbations (and repeated runs for LIME).
    """
    method_upper = method.strip().upper()

    def _run(df_in: pd.DataFrame, run_seed: int) -> List[Dict[str, Any]]:
        if method_upper == "LIME":
            res = explain_module_lime(
                pipeline=pipeline,
                input_df=df_in,
                module=module,
                target_label=target_label,
                top_k=top_k,
                num_samples=300,
                random_state=run_seed,
            )
            return res["contributions"]
        res = explain_module_shap(
            pipeline=pipeline,
            input_df=df_in,
            module=module,
            target_label=target_label,
            top_k=top_k,
            background_samples=50,
        )
        return res["all_contributions"]

    base_contribs = _run(input_df, run_seed=42)
    base_names = [c["raw_name"] for c in base_contribs]
    base_weights = {c["raw_name"]: float(c["contribution"]) for c in base_contribs}

    jaccards: List[float] = []
    corrs: List[float] = []

    for idx in range(n_perturbations):
        pert_df = _perturb_numeric_df(input_df, noise_scale=noise_scale, seed=100 + idx)
        pert_contribs = _run(pert_df, run_seed=100 + idx)
        pert_names = [c["raw_name"] for c in pert_contribs]
        pert_weights = {c["raw_name"]: float(c["contribution"]) for c in pert_contribs}

        jaccards.append(_jaccard_top_k(base_names, pert_names, k=top_k))
        corrs.append(_rank_corr(base_weights, pert_weights))

    mean_jaccard = round(float(np.mean(jaccards)), 4) if jaccards else 1.0
    mean_corr = round(float(np.mean(corrs)), 4) if corrs else 1.0

    return {
        "method": method_upper,
        "module": module,
        "top_k_jaccard": mean_jaccard,
        "rank_correlation": mean_corr,
        "n_perturbations": n_perturbations,
        "noise_scale": noise_scale,
        "is_stable": bool(mean_jaccard >= 0.60 and mean_corr >= 0.50),
    }

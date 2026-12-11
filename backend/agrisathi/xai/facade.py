"""
Unified Stage 5 Explainability Facade.
Combines SHAP + LIME + Stability + Fidelity + Paper Section III.G Caveats
into ExplainabilityContract.
"""

from typing import Dict, Any, Optional
import pandas as pd

from agrisathi.contracts.decision_contracts import (
    ExplainabilityContract,
    FeatureContribution,
    LimeExplanationSummary,
    XaiStabilitySummary,
)
from agrisathi.xai.shap_explainer import explain_module_shap
from agrisathi.xai.lime_explainer import explain_module_lime
from agrisathi.xai.stability import evaluate_xai_stability


def explain_module_full(
    pipeline: Any,
    input_df: pd.DataFrame,
    module: str,
    target_label: Optional[str] = None,
    top_k: int = 6,
    include_stability: bool = False,
) -> ExplainabilityContract:
    """Run SHAP + LIME (and optional stability check) for a trained module pipeline."""
    shap_res = explain_module_shap(
        pipeline=pipeline,
        input_df=input_df,
        module=module,
        target_label=target_label,
        top_k=top_k,
    )
    lime_res = explain_module_lime(
        pipeline=pipeline,
        input_df=input_df,
        module=module,
        target_label=target_label,
        top_k=top_k,
    )

    shap_contribs = [
        FeatureContribution(
            feature=c["feature"],
            raw_name=c["raw_name"],
            contribution=c["contribution"],
            importance=c["importance"],
            impact_percentage=c["impact_percentage"],
            direction=c["direction"],
        )
        for c in shap_res["contributions"]
    ]
    lime_contribs = [
        FeatureContribution(
            feature=c["feature"],
            raw_name=c["raw_name"],
            contribution=c["contribution"],
            importance=c["importance"],
            impact_percentage=c["impact_percentage"],
            direction=c["direction"],
            narrative=c.get("rule"),
        )
        for c in lime_res["contributions"]
    ]

    stability_summary = None
    if include_stability:
        stab = evaluate_xai_stability(
            pipeline=pipeline,
            input_df=input_df,
            module=module,
            method="SHAP",
            target_label=target_label,
            top_k=min(5, top_k),
        )
        stability_summary = XaiStabilitySummary(
            method=stab["method"],
            module=stab["module"],
            top_k_jaccard=stab["top_k_jaccard"],
            rank_correlation=stab["rank_correlation"],
            n_perturbations=stab["n_perturbations"],
            is_stable=stab["is_stable"],
        )

    return ExplainabilityContract(
        module=module,
        shap_base_value=shap_res["base_value"],
        shap_background_samples=shap_res["background_samples"],
        shap_contributions=shap_contribs,
        lime_explanation=LimeExplanationSummary(
            module=module,
            target_label=lime_res["target_label"],
            local_prediction=lime_res["local_prediction"],
            intercept=lime_res["intercept"],
            local_fidelity_r2=lime_res["local_fidelity_r2"],
            num_samples=lime_res["num_samples"],
            contributions=lime_contribs,
        ),
        stability=stability_summary,
    )

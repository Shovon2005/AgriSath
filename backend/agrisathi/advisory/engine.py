"""
Unified Advisory Engine.
Orchestrates soil health, fertilizer dosing, irrigation scheduling, and multi-hazard risk assessment.
"""

from typing import Dict, Any, List, Optional, Tuple
from agrisathi.advisory.profiles import get_crop_profile
from agrisathi.advisory.soil import assess_soil_health
from agrisathi.advisory.fertilizer import calculate_fertilizer_guidance
from agrisathi.advisory.irrigation import calculate_irrigation_advisory
from agrisathi.advisory.risk import assess_environmental_risks
from agrisathi.advisory.comparison import build_crop_comparison_matrix
from agrisathi.advisory.conflicts import detect_inter_module_conflicts
from agrisathi.contracts.decision_contracts import WorkflowStageStatus


def build_workflow_stages(
    sanitized_data: Dict[str, Any],
    soil: Dict[str, Any],
    recommended_crop: str,
    irrigation: Dict[str, Any],
    fertilizer: Dict[str, Any],
    conflict_flags: List[Dict[str, Any]],
    has_xai: bool = True,
) -> List[Dict[str, Any]]:
    """Build the 6-stage proposed AI workflow trace (Paper Fig. 2)."""
    defaulted = sanitized_data.get("_defaulted_fields") or []
    ood = sanitized_data.get("_ood_warnings") or []
    soil_ml = (soil.get("ml_assessment") or {}).get("predicted_class") or soil.get("status")
    irr_ml = (irrigation.get("ml_prediction") or {}).get("predicted_need") or irrigation.get("priority")
    fert_ml = (fertilizer.get("ml_prediction") or {}).get("intensity_category") or "Calculated"

    stages = [
        WorkflowStageStatus(
            stage_number=1,
            stage_name="Data Collection",
            summary=f"Captured soil, climate, and management inputs ({len(defaulted)} defaulted).",
        ),
        WorkflowStageStatus(
            stage_number=2,
            stage_name="Preprocessing",
            summary=f"Validated schema, canonicalized categoricals, {len(ood)} OOD flag(s).",
        ),
        WorkflowStageStatus(
            stage_number=3,
            stage_name="Soil Assessment",
            summary=f"Status: {soil_ml} (Score: {soil.get('score', 'N/A')}/100).",
        ),
        WorkflowStageStatus(
            stage_number=4,
            stage_name="ML Predictions",
            summary=f"Crop: {recommended_crop}; Irrigation: {irr_ml}; Fertilizer: {fert_ml}.",
        ),
        WorkflowStageStatus(
            stage_number=5,
            stage_name="Explainability",
            summary="SHAP + LIME local attributions with model-behavior caveats." if has_xai else "SHAP/LIME skipped.",
        ),
        WorkflowStageStatus(
            stage_number=6,
            stage_name="Decision Support",
            summary=f"Integrated advisory generated with {len(conflict_flags)} conflict flag(s).",
        ),
    ]
    return [s.model_dump() for s in stages]


def generate_full_advisory(
    farm_data: Dict[str, Any],
    recommended_crop: str,
    top_crops: Optional[List[Dict[str, Any]]] = None,
) -> Dict[str, Any]:
    """
    Coordinates all agronomic advisory sub-engines for the target recommended crop.
    Also builds Top-3 crop suitability comparison matrix, conflict flags, and 6-stage trace.
    """
    crop_profile = get_crop_profile(recommended_crop)

    soil = assess_soil_health(farm_data, recommended_crop, crop_profile)
    fertilizer = calculate_fertilizer_guidance(farm_data, recommended_crop, crop_profile)
    irrigation = calculate_irrigation_advisory(farm_data, recommended_crop, crop_profile)
    risks = assess_environmental_risks(farm_data, recommended_crop, crop_profile)

    crops_to_compare = top_crops if top_crops else [{"crop": recommended_crop, "percentage": 100.0}]
    comparison = build_crop_comparison_matrix(crops_to_compare, farm_data, limit=3)

    conflict_flags = detect_inter_module_conflicts(
        farm_data=farm_data,
        crop_name=recommended_crop,
        soil=soil,
        irrigation=irrigation,
        fertilizer=fertilizer,
        risks=risks,
    )
    workflow_stages = build_workflow_stages(
        sanitized_data=farm_data,
        soil=soil,
        recommended_crop=recommended_crop,
        irrigation=irrigation,
        fertilizer=fertilizer,
        conflict_flags=conflict_flags,
        has_xai=True,
    )
    limitations = [
        soil.get("caveat", ""),
        irrigation.get("caveat", ""),
        fertilizer.get("caveat", ""),
        "Explanations (SHAP/LIME) describe model behavior, not causal agronomic proof.",
    ]

    return {
        "crop_name": recommended_crop,
        "crop_profile": crop_profile,
        "soil": soil,
        "fertilizer": fertilizer,
        "irrigation": irrigation,
        "risks": risks,
        "crop_comparison": comparison,
        "conflict_flags": conflict_flags,
        "workflow_stages": workflow_stages,
        "limitations": [lim for lim in limitations if lim],
    }


def run_full_pipeline(
    raw_data: Dict[str, Any],
    allow_defaults: bool = False,
    predictor: Any = None,
) -> Tuple[Dict[str, Any], Dict[str, Any], Dict[str, Any]]:
    """Unified pipeline executing input validation, ML crop inference, and complete agronomic advisory."""
    from agrisathi.core.validator import validate_farm_input
    from agrisathi.ml.predictor import get_predictor

    sanitized = validate_farm_input(raw_data, allow_defaults=allow_defaults)
    pred_engine = predictor if predictor is not None else get_predictor()
    prediction = pred_engine.predict(sanitized)
    advisory = generate_full_advisory(
        sanitized,
        prediction["recommended_crop"],
        top_crops=prediction.get("top_three"),
    )
    return sanitized, prediction, advisory



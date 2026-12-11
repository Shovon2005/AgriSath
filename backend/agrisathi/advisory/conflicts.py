"""
Inter-Module Conflict Flagging Engine (Paper Section III.H).
Explicitly surfaces conflicting or uncertain recommendations across Soil, Crop,
Irrigation, and Fertilizer modules rather than silently reconciling them.
"""

from typing import Dict, Any, List
from agrisathi.contracts.decision_contracts import ConflictFlag
from agrisathi.core.schemas import canonical_water_source, safe_float


def detect_inter_module_conflicts(
    farm_data: Dict[str, Any],
    crop_name: str,
    soil: Dict[str, Any],
    irrigation: Dict[str, Any],
    fertilizer: Dict[str, Any],
    risks: Dict[str, Any],
) -> List[Dict[str, Any]]:
    """Evaluate cross-module consistency and emit explicit ConflictFlag dicts."""
    flags: List[ConflictFlag] = []

    water_source = canonical_water_source(
        farm_data.get("water_source_type_label") or farm_data.get("water_source_type", "Groundwater")
    )
    rainfall = safe_float(farm_data.get("rainfall"), 100.0)
    irr_priority = str(irrigation.get("priority", "Low"))
    ml_irr = (irrigation.get("ml_prediction") or {}).get("predicted_need")

    # 1. High irrigation priority vs Rainwater-only / low-rainfall constraint
    if irr_priority == "High" and (water_source == "Rainwater" or rainfall < 60.0):
        flags.append(
            ConflictFlag(
                code="WATER_AVAILABILITY_CONFLICT",
                severity="warning",
                modules=["crop", "irrigation"],
                message=(
                    f"Crop '{crop_name}' faces {irr_priority} irrigation need while water source is "
                    f"'{water_source}' (seasonal rainfall: {rainfall:.1f} mm)."
                ),
                resolution_note="Verify supplemental water access or select a drought-tolerant alternative crop.",
            )
        )

    # 2. ML irrigation prediction vs Rule-based ET/moisture priority divergence
    if ml_irr and (
        (ml_irr == "Low" and irr_priority == "High")
        or (ml_irr == "High" and irr_priority == "Low")
    ):
        flags.append(
            ConflictFlag(
                code="IRRIGATION_ML_HEURISTIC_DIVERGENCE",
                severity="info",
                modules=["irrigation"],
                message=(
                    f"Static-dataset ML irrigation classifier predicted '{ml_irr}' need, whereas "
                    f"soil-moisture/ET heuristic indicates '{irr_priority}' priority."
                ),
                resolution_note=(
                    "ML irrigation model is trained on static observations without time-series ET; "
                    "prioritize field soil-moisture checks."
                ),
            )
        )

    # 3. Poor soil status vs high-input crop recommendation
    soil_status = str(soil.get("status", ""))
    soil_score = safe_float(soil.get("score"), 70.0)
    if soil_score < 55.0 or "Poor" in soil_status or "Critical" in soil_status:
        flags.append(
            ConflictFlag(
                code="SOIL_SUITABILITY_CONSTRAINT",
                severity="warning",
                modules=["soil", "crop"],
                message=(
                    f"Soil assessment indicates '{soil_status}' (score {soil_score:.0f}/100), "
                    f"which may constrain yield for '{crop_name}' without pre-sowing remediation."
                ),
                resolution_note="Address pH/salinity/NPK deficiencies before sowing or consider resilient crops.",
            )
        )

    # 4. Fertilizer ML intensity vs NPK deficit guidance
    ml_fert = fertilizer.get("ml_prediction") or {}
    ml_cat = ml_fert.get("intensity_category")
    deficits = fertilizer.get("deficits") or {}
    total_deficit = sum(safe_float(deficits.get(k), 0.0) for k in ("N", "P", "K"))
    if ml_cat == "High" and total_deficit <= 10.0:
        flags.append(
            ConflictFlag(
                code="FERTILIZER_RATE_VS_DEFICIT_CONFLICT",
                severity="info",
                modules=["fertilizer", "soil"],
                message=(
                    f"ML fertilizer regressor indicates '{ml_cat}' usage intensity, while soil NPK "
                    f"deficit relative to '{crop_name}' target is minimal ({total_deficit:.1f} kg/ha)."
                ),
                resolution_note=(
                    "Dataset fertilizer_usage is not field-calibrated for site-specific rates; "
                    "follow soil-test NPK deficit guidance."
                ),
            )
        )

    # 5. Out-of-distribution input warnings from Stage 2 validator
    ood_warnings = farm_data.get("_ood_warnings") or []
    if ood_warnings:
        flags.append(
            ConflictFlag(
                code="INPUT_OOD_WARNING",
                severity="warning",
                modules=["preprocessing", "crop"],
                message=" ".join(ood_warnings),
                resolution_note="Predictions near or outside benchmark training distribution carry higher uncertainty.",
            )
        )

    # 6. High environmental risk alert
    risk_level = str(risks.get("overall_risk_level", "Low"))
    if risk_level in ("High", "Severe"):
        flags.append(
            ConflictFlag(
                code="ENVIRONMENTAL_RISK_ALERT",
                severity="critical" if risk_level == "Severe" else "warning",
                modules=["risk", "crop"],
                message=f"Overall environmental risk is '{risk_level}' for '{crop_name}'.",
                resolution_note="Review frost, heat, pest, or waterlogging mitigation actions before committing.",
            )
        )

    return [f.model_dump() for f in flags]

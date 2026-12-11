"""
Stage 5 (Explainability Layer) & Stage 6 (Integrated Decision Support) Contracts.
"""

from typing import Dict, List, Optional, Any
from pydantic import BaseModel, Field

from agrisathi.contracts.module_contracts import (
    SoilAssessmentContract,
    CropRecommendationContract,
    IrrigationDecisionContract,
    FertilizerRecommendationContract,
)


class FeatureContribution(BaseModel):
    feature: str
    raw_name: str
    contribution: float
    importance: float
    impact_percentage: float
    direction: str
    narrative: Optional[str] = None


class LimeExplanationSummary(BaseModel):
    module: str
    target_label: str
    local_prediction: float
    intercept: float
    local_fidelity_r2: Optional[float] = None
    num_samples: int = 1000
    contributions: List[FeatureContribution] = Field(default_factory=list)


class XaiStabilitySummary(BaseModel):
    method: str
    module: str
    top_k_jaccard: float
    rank_correlation: float
    n_perturbations: int
    is_stable: bool


class ExplainabilityContract(BaseModel):
    """Stage 5: Combined SHAP + LIME + Stability + Mandatory Caveats."""

    module: str
    shap_base_value: Optional[float] = None
    shap_background_samples: int = 0
    shap_contributions: List[FeatureContribution] = Field(default_factory=list)
    lime_explanation: Optional[LimeExplanationSummary] = None
    stability: Optional[XaiStabilitySummary] = None
    caveats: List[str] = Field(
        default_factory=lambda: [
            "SHAP and LIME explain model behavior on the learned feature space; they do not prove causal relationships.",
            "Feature attribution stability depends on local perturbations and background distribution.",
            "Explanations do not guarantee agronomic correctness without field validation.",
        ]
    )


class ConflictFlag(BaseModel):
    """Explicitly surfaced inter-module conflict or data limitation (Paper Section III.H)."""

    code: str
    severity: str = Field(..., description="info | warning | critical")
    modules: List[str]
    message: str
    resolution_note: str


class WorkflowStageStatus(BaseModel):
    stage_number: int
    stage_name: str
    status: str = "completed"
    summary: str


class DecisionSupportContract(BaseModel):
    """Stage 6: Unified Integrated Decision Support output."""

    soil_assessment: SoilAssessmentContract
    crop_recommendation: CropRecommendationContract
    irrigation_decision: IrrigationDecisionContract
    fertilizer_recommendation: FertilizerRecommendationContract
    explainability: Dict[str, ExplainabilityContract] = Field(default_factory=dict)
    conflict_flags: List[ConflictFlag] = Field(default_factory=list)
    workflow_stages: List[WorkflowStageStatus] = Field(default_factory=list)
    limitations: List[str] = Field(default_factory=list)
    metadata: Dict[str, Any] = Field(default_factory=dict)

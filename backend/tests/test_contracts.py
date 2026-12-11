"""Tests for inter-module Pydantic data contracts."""

from agrisathi.contracts.data_contracts import InputDataContract, PreprocessingReportContract
from agrisathi.contracts.module_contracts import (
    SoilAssessmentContract,
    CropRecommendationContract,
    CropCandidate,
    IrrigationDecisionContract,
    FertilizerRecommendationContract,
)
from agrisathi.contracts.decision_contracts import (
    ExplainabilityContract,
    LimeExplanationSummary,
    XaiStabilitySummary,
    ConflictFlag,
    WorkflowStageStatus,
    DecisionSupportContract,
)


def test_input_and_preprocessing_contracts():
    inp = InputDataContract(
        N=90, P=42, K=43, ph=6.5, temperature=22.0, humidity=80.0,
        rainfall=200.0, soil_moisture=30.0, soil_type="Clay"
    )
    assert inp.N == 90
    assert inp.soil_type == "Clay"

    prep = PreprocessingReportContract(
        dataset_name="Crop_recommendationV2.csv",
        total_records=2200,
        duplicate_rows=0,
        missing_values_total=0,
        train_records=1760,
        test_records=440,
        split_strategy="stratified_80_20",
        random_state=42,
    )
    assert prep.leakage_free_verified is True


def test_decision_support_contract_assembly():
    soil = SoilAssessmentContract(status="Optimal", score=86.0)
    crop = CropRecommendationContract(
        recommended_crop="rice",
        confidence=0.95,
        top_candidates=[CropCandidate(crop="rice", probability=0.95, percentage=95.0)],
        model_name="RandomForestClassifier",
    )
    irr = IrrigationDecisionContract(need_level="Moderate", schedule="Every 3-4 days")
    fert = FertilizerRecommendationContract(ml_predicted_usage=150.0, ml_intensity_category="Moderate")
    xai = ExplainabilityContract(
        module="crop",
        lime_explanation=LimeExplanationSummary(
            module="crop", target_label="rice", local_prediction=0.91, intercept=0.22
        ),
        stability=XaiStabilitySummary(
            method="LIME", module="crop", top_k_jaccard=0.85, rank_correlation=0.90,
            n_perturbations=5, is_stable=True,
        ),
    )
    ds = DecisionSupportContract(
        soil_assessment=soil,
        crop_recommendation=crop,
        irrigation_decision=irr,
        fertilizer_recommendation=fert,
        explainability={"crop": xai},
        conflict_flags=[
            ConflictFlag(
                code="WATER_SHORTAGE_CONFLICT",
                severity="warning",
                modules=["crop", "irrigation"],
                message="High water demand crop with rainwater-only source.",
                resolution_note="Review supplemental irrigation availability.",
            )
        ],
        workflow_stages=[
            WorkflowStageStatus(stage_number=1, stage_name="Data Collection", summary="Validated 22 inputs")
        ],
    )
    assert ds.crop_recommendation.recommended_crop == "rice"
    assert len(ds.conflict_flags) == 1
    assert len(ds.explainability["crop"].caveats) >= 3

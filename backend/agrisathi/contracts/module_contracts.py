"""
Stage 3 & Stage 4 Module Contracts for Soil, Crop, Irrigation, and Fertilizer.
"""

from typing import Dict, List, Optional, Any
from pydantic import BaseModel, Field


class SoilAssessmentContract(BaseModel):
    """Stage 3: Soil Assessment output contract grounded in dataset indicators."""

    status: str = Field(..., description="Overall nutrient/soil condition class (Low/Moderate/Optimal)")
    ml_predicted_class: Optional[str] = Field(default=None, description="ML classifier prediction")
    ml_confidence: Optional[float] = Field(default=None, description="ML class probability (0-1)")
    score: float = Field(..., description="Composite indicator score (0-100)")
    indicators: Dict[str, Any] = Field(default_factory=dict, description="NPK, pH, OM, moisture breakdown")
    model_name: Optional[str] = Field(default=None, description="Selected ML algorithm name")
    caveat: str = Field(
        default=(
            "Assessment is derived from available NPK, pH, organic matter, and soil moisture "
            "indicators rather than laboratory-grade soil health diagnosis."
        )
    )


class CropCandidate(BaseModel):
    crop: str
    probability: float
    percentage: float


class CropRecommendationContract(BaseModel):
    """Stage 4a: Crop Recommendation ML output contract."""

    recommended_crop: str
    confidence: float
    top_candidates: List[CropCandidate] = Field(default_factory=list)
    model_name: str
    caveat: str = Field(
        default=(
            "Data-driven recommendation learned from benchmark tabular soil/climate features; "
            "not a guaranteed yield-maximizing or field-validated prescription."
        )
    )


class IrrigationDecisionContract(BaseModel):
    """Stage 4b: Smart Irrigation ML + contextual advisory contract."""

    ml_irrigation_need: Optional[str] = Field(default=None, description="ML-predicted irrigation need (Low/Moderate/High)")
    ml_confidence: Optional[float] = Field(default=None, description="ML probability (0-1)")
    model_name: Optional[str] = Field(default=None, description="Selected ML algorithm name")
    need_level: str = Field(..., description="Integrated irrigation need level")
    schedule: str = Field(..., description="Contextual guidance frequency")
    water_source: str = Field(default="Groundwater")
    caveat: str = Field(
        default=(
            "Trained on static tabular observations; classifies irrigation need rather than "
            "operating as a physically validated real-time ET/Kc irrigation controller."
        )
    )


class FertilizerRecommendationContract(BaseModel):
    """Stage 4c: Fertilizer Recommendation ML + nutrient-deficit contract."""

    ml_predicted_usage: Optional[float] = Field(default=None, description="ML-predicted fertilizer usage (dataset units)")
    ml_intensity_category: Optional[str] = Field(default=None, description="Low/Moderate/High usage category")
    model_name: Optional[str] = Field(default=None, description="Selected ML regressor name")
    nutrient_amendments: Dict[str, Any] = Field(default_factory=dict, description="NPK deficit amendments")
    caveat: str = Field(
        default=(
            "Distinguishes model-predicted fertilizer category/intensity and NPK deficit "
            "amendments from field-calibrated quantitative application rates."
        )
    )

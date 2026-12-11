"""
Stage 1 (Input Data Layer) & Stage 2 (Data Preprocessing Layer) Contracts.
"""

from typing import Dict, List, Optional, Any
from pydantic import BaseModel, Field


class InputDataContract(BaseModel):
    """Validated farm input contract entering Stage 1 & Stage 2."""

    N: float = Field(..., description="Soil Nitrogen (kg/ha)")
    P: float = Field(..., description="Soil Phosphorus (kg/ha)")
    K: float = Field(..., description="Soil Potassium (kg/ha)")
    ph: float = Field(..., description="Soil pH")
    temperature: float = Field(..., description="Ambient temperature (C)")
    humidity: float = Field(..., description="Relative humidity (%)")
    rainfall: float = Field(..., description="Seasonal/expected rainfall (mm)")
    soil_moisture: float = Field(..., description="Soil moisture (%)")
    soil_type: str = Field(..., description="Canonical soil type (Clay/Loamy/Sandy)")
    sunlight_exposure: float = Field(default=8.0, description="Daily sunlight hours")
    wind_speed: float = Field(default=10.0, description="Wind speed (km/h)")
    co2_concentration: float = Field(default=400.0, description="Atmospheric CO2 (ppm)")
    organic_matter: float = Field(default=3.0, description="Soil organic matter (%)")
    irrigation_frequency: float = Field(default=3.0, description="Irrigation events/week")
    crop_density: float = Field(default=12.0, description="Crop planting density")
    pest_pressure: float = Field(default=30.0, description="Pest pressure index")
    fertilizer_usage: float = Field(default=100.0, description="Baseline fertilizer usage (kg/ha)")
    growth_stage: str = Field(default="Vegetative", description="Canonical crop growth stage")
    urban_area_proximity: float = Field(default=15.0, description="Distance to urban area (km)")
    water_source_type: str = Field(default="Groundwater", description="Canonical water source")
    frost_risk: float = Field(default=10.0, description="Frost risk index")
    water_usage_efficiency: float = Field(default=2.0, description="Water usage efficiency")

    location: Optional[str] = Field(default=None, description="Optional farm location")
    season: Optional[str] = Field(default=None, description="Optional cropping season")
    farm_area: float = Field(default=1.0, description="Farm area")
    farm_area_unit: str = Field(default="hectare", description="Area unit")
    ood_warnings: List[str] = Field(default_factory=list, description="Out-of-distribution input flags")
    missing_fields_defaulted: List[str] = Field(default_factory=list, description="Fields populated via defaults")


class PreprocessingReportContract(BaseModel):
    """Audit report for Stage 2 leakage-free preprocessing."""

    dataset_name: str
    total_records: int
    duplicate_rows: int
    near_duplicate_rows: int = 0
    missing_values_total: int
    outlier_counts: Dict[str, int] = Field(default_factory=dict)
    train_records: int
    val_records: int = 0
    test_records: int
    split_strategy: str
    random_state: int
    leakage_free_verified: bool = True
    notes: List[str] = Field(default_factory=list)
    metadata: Dict[str, Any] = Field(default_factory=dict)

"""
Dataset loading and preprocessing for model training and evaluation.
"""

from pathlib import Path
from typing import Tuple, List
import pandas as pd

from agrisathi.config import Config
from agrisathi.core.exceptions import ValidationError
from agrisathi.core.schemas import (
    FEATURE_NAMES,
    canonical_soil_type,
    canonical_growth_stage,
    canonical_water_source,
)

SOIL_FEATURE_NAMES: List[str] = [
    "N", "P", "K", "ph", "soil_moisture", "soil_type", "organic_matter",
]

IRRIGATION_FEATURE_NAMES: List[str] = [
    "temperature", "humidity", "rainfall", "soil_moisture", "soil_type",
    "sunlight_exposure", "wind_speed", "growth_stage", "water_source_type",
    "crop_density",
]

FERTILIZER_FEATURE_NAMES: List[str] = [
    "N", "P", "K", "ph", "soil_moisture", "soil_type", "organic_matter",
    "temperature", "humidity", "rainfall", "growth_stage", "crop_density",
    "pest_pressure",
]


def load_raw_dataframe(csv_path: Path = None) -> pd.DataFrame:
    """Load dataset and normalize categorical columns into canonical string labels."""
    path = csv_path or Config.DATASET_PATH
    if not path.exists():
        raise FileNotFoundError(f"Dataset not found at {path}")

    df = pd.read_csv(path)
    missing_cols = [c for c in FEATURE_NAMES if c not in df.columns]
    if missing_cols:
        raise ValidationError(f"Dataset missing required feature columns: {missing_cols}")
    if "label" not in df.columns:
        raise ValidationError("Dataset missing target column 'label'")

    df["soil_type"] = df["soil_type"].apply(canonical_soil_type)
    df["growth_stage"] = df["growth_stage"].apply(canonical_growth_stage)
    df["water_source_type"] = df["water_source_type"].apply(canonical_water_source)
    return df


SOIL_SCORE_MAX = 6


def derive_soil_score(df: pd.DataFrame) -> pd.Series:
    """
    Soil nutrient-status checklist score (0-6): one point for each indicator inside
    its agronomic range (N, P, K, pH, organic matter, soil moisture).
    This is the continuous (ordinal) regression target for the soil module.
    """
    score = (
        df["N"].between(40, 140).astype(int)
        + df["P"].between(25, 95).astype(int)
        + df["K"].between(25, 120).astype(int)
        + df["ph"].between(5.5, 7.5).astype(int)
        + (df["organic_matter"] >= 2.5).astype(int)
        + (df["soil_moisture"] >= 20.0).astype(int)
    )
    return score.astype(float)


def soil_score_to_status(score) -> str:
    """Map a (possibly fractional) soil checklist score to Low / Moderate / Optimal."""
    s = min(max(round(float(score)), 0), SOIL_SCORE_MAX)
    if s >= 5:
        return "Optimal"
    if s >= 3:
        return "Moderate"
    return "Low"


def derive_soil_fertility_target(df: pd.DataFrame) -> pd.Series:
    """Soil nutrient status class ('Low', 'Moderate', 'Optimal') derived from the checklist score."""
    return derive_soil_score(df).apply(soil_score_to_status)


def irrigation_frequency_to_need(freq) -> str:
    """Map (possibly fractional) irrigation frequency to Low / Moderate / High need."""
    f = float(freq)
    if f <= 2:
        return "Low"
    if f <= 4:
        return "Moderate"
    return "High"


def derive_irrigation_need_target(df: pd.DataFrame) -> pd.Series:
    """Irrigation need class ('Low', 'Moderate', 'High') from recorded irrigation_frequency."""
    return df["irrigation_frequency"].apply(irrigation_frequency_to_need)


def load_regression_target(module: str, csv_path: Path = None) -> pd.Series:
    """Continuous target for the regression formulation of the soil / irrigation modules."""
    df = load_raw_dataframe(csv_path)
    key = module.strip().lower()
    if key == "soil":
        return derive_soil_score(df)
    if key == "irrigation":
        return df["irrigation_frequency"].astype(float)
    raise ValueError(f"No regression target for module '{module}'. Expected: soil, irrigation.")


def load_module_dataset(
    module: str,
    csv_path: Path = None,
) -> Tuple[pd.DataFrame, pd.Series]:
    """Load leakage-free (X, y) for a specific module: 'crop', 'soil', 'irrigation', 'fertilizer'."""
    df = load_raw_dataframe(csv_path)
    key = module.strip().lower()
    if key == "crop":
        return df[FEATURE_NAMES].copy(), df["label"].copy()
    if key == "soil":
        return df[SOIL_FEATURE_NAMES].copy(), derive_soil_fertility_target(df)
    if key == "irrigation":
        return df[IRRIGATION_FEATURE_NAMES].copy(), derive_irrigation_need_target(df)
    if key == "fertilizer":
        return df[FERTILIZER_FEATURE_NAMES].copy(), df["fertilizer_usage"].astype(float).copy()
    raise ValueError(f"Unknown module '{module}'. Expected one of: crop, soil, irrigation, fertilizer.")

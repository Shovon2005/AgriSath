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


def derive_soil_fertility_target(df: pd.DataFrame) -> pd.Series:
    """
    Derive indicator-based soil nutrient/condition class ('Low', 'Moderate', 'Optimal')
    strictly from available NPK, pH, organic matter, and soil moisture indicators.
    """
    def _classify_row(row: pd.Series) -> str:
        score = 0
        if 40 <= row["N"] <= 140:
            score += 1
        if 25 <= row["P"] <= 95:
            score += 1
        if 25 <= row["K"] <= 120:
            score += 1
        if 5.5 <= row["ph"] <= 7.5:
            score += 1
        if row["organic_matter"] >= 2.5:
            score += 1
        if row["soil_moisture"] >= 20.0:
            score += 1
        if score >= 5:
            return "Optimal"
        if score >= 3:
            return "Moderate"
        return "Low"

    return df.apply(_classify_row, axis=1)


def derive_irrigation_need_target(df: pd.DataFrame) -> pd.Series:
    """
    Derive static-dataset irrigation need class ('Low', 'Moderate', 'High')
    from recorded irrigation_frequency.
    """
    def _classify_freq(val: float) -> str:
        if val <= 2:
            return "Low"
        if val <= 4:
            return "Moderate"
        return "High"

    return df["irrigation_frequency"].apply(_classify_freq)


def load_dataset(csv_path: Path = None) -> Tuple[pd.DataFrame, pd.Series]:
    """
    Load crop dataset and normalize categorical columns into string labels.
    Returns (X, y) for crop recommendation.
    """
    df = load_raw_dataframe(csv_path)
    X = df[FEATURE_NAMES].copy()
    y = df["label"].copy()
    return X, y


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

"""
Stage 1 (Input Data Layer) & Stage 2 (Preprocessing) Dataset Audit Utilities.
Provides schema validation, unit documentation, missingness analysis,
duplicate/near-duplicate detection, outlier investigation, and target balance.
"""

from pathlib import Path
from typing import Dict, Any, List, Optional
import numpy as np
import pandas as pd

from agrisathi.config import Config
from agrisathi.core.schemas import FEATURE_NAMES, FEATURE_MAP


def inspect_schema_and_missingness(
    df: pd.DataFrame,
    dataset_path: Optional[Path] = None,
) -> Dict[str, Any]:
    """Validate expected columns, document units, and compute per-column missingness."""
    expected_cols = list(FEATURE_NAMES) + ["label"]
    missing_cols = [c for c in expected_cols if c not in df.columns]
    extra_cols = [c for c in df.columns if c not in expected_cols]

    missing_counts = {str(col): int(df[col].isna().sum()) for col in df.columns}
    missing_pct = {
        str(col): round(float(df[col].isna().mean() * 100.0), 4)
        for col in df.columns
    }

    units = {}
    for col in FEATURE_NAMES:
        spec = FEATURE_MAP.get(col)
        units[col] = spec.unit if spec and spec.unit else "dimensionless/categorical"

    return {
        "dataset_name": (dataset_path.name if dataset_path else "Crop_recommendationV2.csv"),
        "n_rows": int(len(df)),
        "n_columns": int(df.shape[1]),
        "columns": list(df.columns),
        "missing_expected_columns": missing_cols,
        "extra_columns": extra_cols,
        "schema_valid": len(missing_cols) == 0,
        "missing_values_total": int(sum(missing_counts.values())),
        "missing_by_column": missing_counts,
        "missing_pct_by_column": missing_pct,
        "units": units,
    }


def detect_duplicates(
    df: pd.DataFrame,
    feature_cols: Optional[List[str]] = None,
    round_decimals: int = 2,
) -> Dict[str, Any]:
    """Detect exact duplicate rows and rounded near-duplicate feature rows (Paper Section V.B)."""
    exact_dups = int(df.duplicated().sum())
    cols = feature_cols or [c for c in FEATURE_NAMES if c in df.columns]
    feature_dups = int(df[cols].duplicated().sum()) if cols else 0

    near_dups = 0
    if cols:
        rounded = df[cols].copy()
        for col in rounded.select_dtypes(include=[np.number]).columns:
            rounded[col] = rounded[col].round(round_decimals)
        near_dups = int(rounded.duplicated().sum())

    return {
        "exact_duplicate_rows": exact_dups,
        "feature_duplicate_rows": feature_dups,
        "near_duplicate_rows": near_dups,
        "round_decimals": round_decimals,
    }


def investigate_outliers(
    df: pd.DataFrame,
    z_threshold: float = 3.0,
) -> Dict[str, Any]:
    """Report IQR and Z-score outlier counts per numeric column without mutating data."""
    numeric_cols = [c for c in df.select_dtypes(include=[np.number]).columns if c != "label"]
    iqr_counts: Dict[str, int] = {}
    z_counts: Dict[str, int] = {}
    bounds: Dict[str, Dict[str, float]] = {}

    for col in numeric_cols:
        series = df[col].dropna()
        if series.empty:
            iqr_counts[col] = 0
            z_counts[col] = 0
            continue

        q1 = float(series.quantile(0.25))
        q3 = float(series.quantile(0.75))
        iqr = q3 - q1
        lower = q1 - 1.5 * iqr
        upper = q3 + 1.5 * iqr
        iqr_outliers = int(((series < lower) | (series > upper)).sum())

        std = float(series.std(ddof=0))
        if std > 0:
            z_scores = (series - float(series.mean())) / std
            z_outliers = int((z_scores.abs() > z_threshold).sum())
        else:
            z_outliers = 0

        iqr_counts[col] = iqr_outliers
        z_counts[col] = z_outliers
        bounds[col] = {
            "min": round(float(series.min()), 4),
            "q1": round(q1, 4),
            "median": round(float(series.median()), 4),
            "q3": round(q3, 4),
            "max": round(float(series.max()), 4),
            "iqr_lower": round(lower, 4),
            "iqr_upper": round(upper, 4),
        }

    return {
        "iqr_outlier_counts": iqr_counts,
        "zscore_outlier_counts": z_counts,
        "z_threshold": z_threshold,
        "total_iqr_outliers": int(sum(iqr_counts.values())),
        "column_bounds": bounds,
    }


def summarize_target_distributions(df: pd.DataFrame) -> Dict[str, Any]:
    """Summarize target distributions for Crop, Soil, Irrigation, and Fertilizer."""
    summary: Dict[str, Any] = {}

    if "label" in df.columns:
        counts = df["label"].astype(str).value_counts().to_dict()
        summary["crop"] = {
            "n_classes": len(counts),
            "class_counts": {k: int(v) for k, v in counts.items()},
            "min_class_count": int(min(counts.values())) if counts else 0,
            "max_class_count": int(max(counts.values())) if counts else 0,
            "is_balanced": len(set(counts.values())) == 1 if counts else False,
        }

    if "fertilizer_usage" in df.columns:
        fert = df["fertilizer_usage"].dropna()
        summary["fertilizer_usage"] = {
            "count": int(len(fert)),
            "mean": round(float(fert.mean()), 4),
            "std": round(float(fert.std(ddof=0)), 4),
            "min": round(float(fert.min()), 4),
            "median": round(float(fert.median()), 4),
            "max": round(float(fert.max()), 4),
        }

    if "irrigation_frequency" in df.columns:
        irr = df["irrigation_frequency"].dropna()
        summary["irrigation_frequency"] = {
            "count": int(len(irr)),
            "value_counts": {str(k): int(v) for k, v in irr.value_counts().sort_index().items()},
        }

    if "soil_moisture" in df.columns:
        sm = df["soil_moisture"].dropna()
        summary["soil_moisture"] = {
            "count": int(len(sm)),
            "mean": round(float(sm.mean()), 4),
            "min": round(float(sm.min()), 4),
            "max": round(float(sm.max()), 4),
        }

    return summary


def run_full_dataset_audit(dataset_path: Optional[Path] = None) -> Dict[str, Any]:
    """Run complete Stage 1 & Stage 2 dataset audit on the configured CSV."""
    path = dataset_path or Config.DATASET_PATH
    df = pd.read_csv(path)
    return {
        "schema_and_missingness": inspect_schema_and_missingness(df, path),
        "duplicates": detect_duplicates(df),
        "outliers": investigate_outliers(df),
        "target_distributions": summarize_target_distributions(df),
    }

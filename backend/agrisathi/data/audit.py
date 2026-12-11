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

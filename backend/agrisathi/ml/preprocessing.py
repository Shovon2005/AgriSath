"""
Stage 2: Leakage-Free Data Preprocessing Layer.
Enforces train/validation/test separation BEFORE any data-dependent transformation is fitted.
"""

import json
from pathlib import Path
from typing import Dict, Any, List, Optional, Tuple
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from agrisathi.config import Config
from agrisathi.contracts.data_contracts import PreprocessingReportContract


KNOWN_CATEGORIES: Dict[str, List[str]] = {
    "soil_type": ["Clay", "Loamy", "Sandy"],
    "growth_stage": ["Flowering", "Maturity", "Seedling", "Vegetative"],
    "water_source_type": ["Canal", "Groundwater", "Rainwater", "River"],
}


def leakage_free_split(
    X: pd.DataFrame,
    y: pd.Series,
    test_size: float = 0.20,
    val_size: float = 0.0,
    stratify: bool = True,
    random_state: int = 42,
) -> Tuple[pd.DataFrame, Optional[pd.DataFrame], pd.DataFrame, pd.Series, Optional[pd.Series], pd.Series]:
    """
    Split features and targets into train/(val)/test BEFORE fitting any preprocessor.
    Returns (X_train, X_val, X_test, y_train, y_val, y_test).
    """
    strat_arg = y if stratify else None
    X_train_full, X_test, y_train_full, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state, stratify=strat_arg
    )

    if val_size and val_size > 0.0:
        rel_val = val_size / (1.0 - test_size)
        strat_val = y_train_full if stratify else None
        X_train, X_val, y_train, y_val = train_test_split(
            X_train_full, y_train_full, test_size=rel_val, random_state=random_state, stratify=strat_val
        )
        return X_train, X_val, X_test, y_train, y_val, y_test

    return X_train_full, None, X_test, y_train_full, None, y_test


def build_tabular_preprocessor(
    feature_columns: List[str],
    scale_numeric: bool = False,
) -> ColumnTransformer:
    """
    Build a ColumnTransformer for any module's feature subset.
    Uses OneHotEncoder for categoricals and either StandardScaler or passthrough for numerics.
    """
    cat_cols = [c for c in feature_columns if c in KNOWN_CATEGORIES]
    num_cols = [c for c in feature_columns if c not in KNOWN_CATEGORIES]

    transformers = []
    if cat_cols:
        categories_list = [KNOWN_CATEGORIES[col] for col in cat_cols]
        transformers.append(
            (
                "categorical",
                OneHotEncoder(
                    categories=categories_list,
                    handle_unknown="ignore",
                    sparse_output=False,
                ),
                cat_cols,
            )
        )

    if num_cols:
        num_transformer = StandardScaler() if scale_numeric else "passthrough"
        transformers.append(("numeric", num_transformer, num_cols))

    return ColumnTransformer(transformers=transformers)

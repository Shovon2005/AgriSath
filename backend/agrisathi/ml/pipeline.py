"""
Machine learning pipeline definition.
Delegates tabular preprocessing to agrisathi.ml.preprocessing.build_tabular_preprocessor.
"""

from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier

from agrisathi.core.schemas import FEATURE_NAMES
from agrisathi.ml.preprocessing import KNOWN_CATEGORIES, build_tabular_preprocessor  # noqa: F401


def build_pipeline(
    n_estimators: int = 300,
    random_state: int = 42,
    max_depth: int = None,
) -> Pipeline:
    """Build production scikit-learn pipeline."""
    preprocessor = build_tabular_preprocessor(list(FEATURE_NAMES), scale_numeric=False)
    model = RandomForestClassifier(
        n_estimators=n_estimators,
        random_state=random_state,
        max_depth=max_depth,
        n_jobs=-1,
    )
    return Pipeline(steps=[("preprocessor", preprocessor), ("model", model)])

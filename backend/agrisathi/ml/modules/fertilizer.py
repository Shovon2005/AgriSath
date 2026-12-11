"""
Stage 4c: Fertilizer Recommendation ML Module.
Trains and benchmarks regressors predicting dataset fertilizer_usage (in dataset units)
from soil, climate, and crop context. Explicitly distinguishes model-predicted
usage/intensity from field-calibrated quantitative application rates.
"""

from typing import Dict, Any, List, Tuple
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor, HistGradientBoostingRegressor
from sklearn.linear_model import Ridge
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeRegressor

from agrisathi.config import Config
from agrisathi.ml.dataset import load_module_dataset
from agrisathi.ml.modules.base import benchmark_regression_models, save_module_artifacts
from agrisathi.utils.logger import get_logger

logger = get_logger("agrisathi.ml.modules.fertilizer")


def classify_fertilizer_intensity(usage_value: float) -> str:
    """Map predicted fertilizer usage into Low / Moderate / High intensity category."""
    if usage_value < 90.0:
        return "Low"
    if usage_value <= 150.0:
        return "Moderate"
    return "High"


def get_fertilizer_model_specs(random_state: int = 42) -> List[Dict[str, Any]]:
    return [
        {
            "name": "DummyBaseline",
            "is_baseline": True,
            "scale_numeric": False,
            "hyperparameters": {"strategy": "mean"},
            "factory": lambda: DummyRegressor(strategy="mean"),
        },
        {
            "name": "Ridge",
            "scale_numeric": True,
            "hyperparameters": {"alpha": 1.0, "random_state": random_state},
            "factory": lambda: Ridge(alpha=1.0, random_state=random_state),
        },
        {
            "name": "DecisionTreeRegressor",
            "scale_numeric": False,
            "hyperparameters": {"max_depth": 8, "random_state": random_state},
            "factory": lambda: DecisionTreeRegressor(max_depth=8, random_state=random_state),
        },
        {
            "name": "RandomForestRegressor",
            "scale_numeric": False,
            "hyperparameters": {"n_estimators": 200, "max_depth": 12, "random_state": random_state},
            "factory": lambda: RandomForestRegressor(
                n_estimators=200, max_depth=12, random_state=random_state, n_jobs=-1
            ),
        },
        {
            "name": "HistGradientBoostingRegressor",
            "scale_numeric": False,
            "hyperparameters": {"max_iter": 200, "random_state": random_state},
            "factory": lambda: HistGradientBoostingRegressor(max_iter=200, random_state=random_state),
        },
    ]


def train_and_benchmark_fertilizer(
    test_size: float = 0.20,
    cv_folds: int = 5,
    random_state: int = 42,
    save_artifacts: bool = True,
) -> Tuple[Pipeline, Dict[str, Any], List[Dict[str, Any]]]:
    """Train, CV-evaluate, and benchmark Fertilizer Recommendation ML regressors."""
    X, y = load_module_dataset("fertilizer")
    specs = get_fertilizer_model_specs(random_state=random_state)
    pipeline, metrics, benchmark = benchmark_regression_models(
        X, y, specs, test_size=test_size, cv_folds=cv_folds, random_state=random_state
    )
    metrics["module"] = "fertilizer_recommendation"
    metrics["target_definition"] = (
        "Dataset fertilizer_usage regression (kg/ha dataset units); "
        "not a field-calibrated quantitative application rate"
    )

    if save_artifacts:
        Config.ensure_directories()
        save_module_artifacts(
            pipeline=pipeline,
            metrics=metrics,
            benchmark_rows=benchmark,
            model_path=Config.FERTILIZER_MODEL_PATH,
            metrics_path=Config.FERTILIZER_METRICS_PATH,
            benchmark_path=Config.EXPERIMENTS_DIR / "fertilizer_benchmark.json",
        )
        logger.info(
            "Fertilizer Recommendation best model: %s (test_rmse=%.4f)",
            metrics["selected_model"],
            metrics["rmse"],
        )

    return pipeline, metrics, benchmark

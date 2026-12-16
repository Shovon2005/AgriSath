"""
Stage 3: Soil Assessment ML Module (regression formulation).
Regresses the 0-6 soil checklist score (one point per indicator inside its agronomic range:
N, P, K, pH, organic matter, soil moisture) from the soil features, then maps the predicted
score to the indicator-based status ('Low', 'Moderate', 'Optimal').
Models are compared by 5-fold cross-validated RMSE; the held-out test set is used once to report.
"""

from typing import Dict, Any, List, Tuple
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import ExtraTreesRegressor, HistGradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeRegressor

from agrisathi.config import Config
from agrisathi.ml.dataset import load_module_dataset, load_regression_target, soil_score_to_status
from agrisathi.ml.modules.base import benchmark_regression_models, save_module_artifacts
from agrisathi.utils.logger import get_logger

logger = get_logger("agrisathi.ml.modules.soil")

def get_soil_model_specs(random_state: int = 42) -> List[Dict[str, Any]]:
    return [
        {
            "name": "DummyBaseline",
            "is_baseline": True,
            "scale_numeric": False,
            "hyperparameters": {"strategy": "mean"},
            "factory": lambda: DummyRegressor(strategy="mean"),
        },
        {
            "name": "LinearRegression",
            "scale_numeric": True,
            "hyperparameters": {},
            "factory": lambda: LinearRegression(),
        },
        {
            "name": "Ridge",
            "scale_numeric": True,
            "hyperparameters": {"alpha": 1.0, "random_state": random_state},
            "factory": lambda: Ridge(alpha=1.0, random_state=random_state),
        },
        {
            "name": "KNeighborsRegressor",
            "scale_numeric": True,
            "hyperparameters": {"n_neighbors": 7},
            "factory": lambda: KNeighborsRegressor(n_neighbors=7),
        },
        {
            "name": "DecisionTreeRegressor",
            "scale_numeric": False,
            "hyperparameters": {"max_depth": 10, "random_state": random_state},
            "factory": lambda: DecisionTreeRegressor(max_depth=10, random_state=random_state),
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
            "name": "ExtraTreesRegressor",
            "scale_numeric": False,
            "hyperparameters": {"n_estimators": 200, "max_depth": 12, "random_state": random_state},
            "factory": lambda: ExtraTreesRegressor(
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


def train_and_benchmark_soil(
    test_size: float = 0.20,
    cv_folds: int = 5,
    random_state: int = 42,
    save_artifacts: bool = True,
) -> Tuple[Pipeline, Dict[str, Any], List[Dict[str, Any]]]:
    """Train, CV-evaluate, and benchmark Soil Assessment regressors (score -> status)."""
    X, y_class = load_module_dataset("soil")
    y_score = load_regression_target("soil")
    specs = get_soil_model_specs(random_state=random_state)
    pipeline, metrics, benchmark = benchmark_regression_models(
        X, y_score, specs,
        test_size=test_size, cv_folds=cv_folds, random_state=random_state,
        strat_labels=y_class, to_class=soil_score_to_status, select_by="cv",
    )
    metrics["module"] = "soil_assessment"
    metrics["task_type"] = "regression_to_status"
    metrics["target_definition"] = (
        "Soil checklist score (0-6) regressed from NPK, pH, OM, moisture; "
        "rounded score mapped to status Low (0-2) / Moderate (3-4) / Optimal (5-6)"
    )

    if save_artifacts:
        Config.ensure_directories()
        save_module_artifacts(
            pipeline=pipeline,
            metrics=metrics,
            benchmark_rows=benchmark,
            model_path=Config.SOIL_MODEL_PATH,
            metrics_path=Config.SOIL_METRICS_PATH,
            benchmark_path=Config.EXPERIMENTS_DIR / "soil_benchmark.json",
        )
        logger.info(
            "Soil Assessment best model: %s (test_rmse=%.4f, status_acc=%.4f)",
            metrics["selected_model"], metrics["rmse"], metrics["accuracy"],
        )

    return pipeline, metrics, benchmark

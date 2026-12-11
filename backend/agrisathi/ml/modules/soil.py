"""
Stage 3: Soil Assessment ML Module.
Trains and benchmarks classifiers predicting indicator-based soil nutrient status
('Low', 'Moderate', 'Optimal') from NPK, pH, organic matter, soil moisture, and soil type.
"""

from typing import Dict, Any, List, Tuple
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier, HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeClassifier

from agrisathi.config import Config
from agrisathi.ml.dataset import load_module_dataset
from agrisathi.ml.modules.base import benchmark_classification_models, save_module_artifacts
from agrisathi.utils.logger import get_logger

logger = get_logger("agrisathi.ml.modules.soil")


def get_soil_model_specs(random_state: int = 42) -> List[Dict[str, Any]]:
    return [
        {
            "name": "DummyBaseline",
            "is_baseline": True,
            "scale_numeric": False,
            "hyperparameters": {"strategy": "most_frequent"},
            "factory": lambda: DummyClassifier(strategy="most_frequent"),
        },
        {
            "name": "LogisticRegression",
            "scale_numeric": True,
            "hyperparameters": {"max_iter": 1000, "random_state": random_state},
            "factory": lambda: LogisticRegression(max_iter=1000, random_state=random_state),
        },
        {
            "name": "DecisionTreeClassifier",
            "scale_numeric": False,
            "hyperparameters": {"max_depth": 10, "random_state": random_state},
            "factory": lambda: DecisionTreeClassifier(max_depth=10, random_state=random_state),
        },
        {
            "name": "RandomForestClassifier",
            "scale_numeric": False,
            "hyperparameters": {"n_estimators": 200, "max_depth": 12, "random_state": random_state},
            "factory": lambda: RandomForestClassifier(
                n_estimators=200, max_depth=12, random_state=random_state, n_jobs=-1
            ),
        },
        {
            "name": "HistGradientBoostingClassifier",
            "scale_numeric": False,
            "hyperparameters": {"max_iter": 200, "random_state": random_state},
            "factory": lambda: HistGradientBoostingClassifier(max_iter=200, random_state=random_state),
        },
    ]


def train_and_benchmark_soil(
    test_size: float = 0.20,
    cv_folds: int = 5,
    random_state: int = 42,
    save_artifacts: bool = True,
) -> Tuple[Pipeline, Dict[str, Any], List[Dict[str, Any]]]:
    """Train, CV-evaluate, and benchmark Soil Assessment ML models."""
    X, y = load_module_dataset("soil")
    specs = get_soil_model_specs(random_state=random_state)
    pipeline, metrics, benchmark = benchmark_classification_models(
        X, y, specs, test_size=test_size, cv_folds=cv_folds, random_state=random_state
    )
    metrics["module"] = "soil_assessment"
    metrics["target_definition"] = "Indicator-based soil status (Low/Moderate/Optimal) from NPK, pH, OM, moisture"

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
        logger.info("Soil Assessment best model: %s (test_acc=%.4f)", metrics["selected_model"], metrics["accuracy"])

    return pipeline, metrics, benchmark

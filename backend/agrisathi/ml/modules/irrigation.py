"""
Stage 4b: Smart Irrigation ML Module.
Trains and benchmarks classifiers predicting static-dataset irrigation need
('Low', 'Moderate', 'High') from moisture, weather, soil, and crop-stage context.
Explicitly does NOT claim real-time physical ET/Kc irrigation control.
"""

from typing import Dict, Any, List, Tuple
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier, HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeClassifier

from agrisathi.config import Config
from agrisathi.ml.dataset import load_module_dataset
from agrisathi.ml.modules.base import benchmark_classification_models, save_module_artifacts
from agrisathi.utils.logger import get_logger

logger = get_logger("agrisathi.ml.modules.irrigation")


def get_irrigation_model_specs(random_state: int = 42) -> List[Dict[str, Any]]:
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
            "name": "KNeighborsClassifier",
            "scale_numeric": True,
            "hyperparameters": {"n_neighbors": 7},
            "factory": lambda: KNeighborsClassifier(n_neighbors=7),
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


def train_and_benchmark_irrigation(
    test_size: float = 0.20,
    cv_folds: int = 5,
    random_state: int = 42,
    save_artifacts: bool = True,
) -> Tuple[Pipeline, Dict[str, Any], List[Dict[str, Any]]]:
    """Train, CV-evaluate, and benchmark Smart Irrigation ML models."""
    X, y = load_module_dataset("irrigation")
    specs = get_irrigation_model_specs(random_state=random_state)
    pipeline, metrics, benchmark = benchmark_classification_models(
        X, y, specs, test_size=test_size, cv_folds=cv_folds, random_state=random_state
    )
    metrics["module"] = "smart_irrigation"
    metrics["target_definition"] = (
        "Static-dataset irrigation need class (Low/Moderate/High) from irrigation_frequency; "
        "not a physically validated real-time ET/Kc controller"
    )

    if save_artifacts:
        Config.ensure_directories()
        save_module_artifacts(
            pipeline=pipeline,
            metrics=metrics,
            benchmark_rows=benchmark,
            model_path=Config.IRRIGATION_MODEL_PATH,
            metrics_path=Config.IRRIGATION_METRICS_PATH,
            benchmark_path=Config.EXPERIMENTS_DIR / "irrigation_benchmark.json",
        )
        logger.info("Smart Irrigation best model: %s (test_acc=%.4f)", metrics["selected_model"], metrics["accuracy"])

    return pipeline, metrics, benchmark

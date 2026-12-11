"""
Stage 4a: Crop Recommendation ML Module.
Benchmarks 7 candidate classifiers (Dummy, LogisticRegression, KNN, DecisionTree,
ExtraTrees, RandomForest, HistGradientBoosting) with Stratified K-Fold CV.
"""

import json
import joblib
from typing import Dict, Any, List, Tuple
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import (
    RandomForestClassifier,
    ExtraTreesClassifier,
    HistGradientBoostingClassifier,
)
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline
from sklearn.tree import DecisionTreeClassifier

from agrisathi.config import Config
from agrisathi.core.schemas import FEATURE_NAMES
from agrisathi.ml.dataset import load_module_dataset
from agrisathi.ml.modules.base import benchmark_classification_models, save_module_artifacts
from agrisathi.utils.logger import get_logger

logger = get_logger("agrisathi.ml.modules.crop")


def get_crop_model_specs(random_state: int = 42) -> List[Dict[str, Any]]:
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
            "hyperparameters": {"max_depth": None, "random_state": random_state},
            "factory": lambda: DecisionTreeClassifier(random_state=random_state),
        },
        {
            "name": "ExtraTreesClassifier",
            "scale_numeric": False,
            "hyperparameters": {"n_estimators": 300, "random_state": random_state},
            "factory": lambda: ExtraTreesClassifier(
                n_estimators=300, random_state=random_state, n_jobs=-1
            ),
        },
        {
            "name": "RandomForestClassifier",
            "scale_numeric": False,
            "hyperparameters": {"n_estimators": 300, "random_state": random_state},
            "factory": lambda: RandomForestClassifier(
                n_estimators=300, random_state=random_state, n_jobs=-1
            ),
        },
        {
            "name": "HistGradientBoostingClassifier",
            "scale_numeric": False,
            "hyperparameters": {"max_iter": 200, "random_state": random_state},
            "factory": lambda: HistGradientBoostingClassifier(
                max_iter=200, random_state=random_state
            ),
        },
    ]


def train_and_benchmark_crop(
    test_size: float = 0.20,
    cv_folds: int = 5,
    random_state: int = 42,
    save_artifacts: bool = True,
) -> Tuple[Pipeline, Dict[str, Any], List[Dict[str, Any]]]:
    """Train, CV-evaluate, and benchmark Crop Recommendation ML models."""
    X, y = load_module_dataset("crop")
    specs = get_crop_model_specs(random_state=random_state)
    pipeline, metrics, benchmark = benchmark_classification_models(
        X, y, specs, test_size=test_size, cv_folds=cv_folds, random_state=random_state
    )
    metrics["module"] = "crop_recommendation"
    metrics["target_definition"] = "22-class crop label from soil and climatic attributes"

    if save_artifacts:
        Config.ensure_directories()
        save_module_artifacts(
            pipeline=pipeline,
            metrics=metrics,
            benchmark_rows=benchmark,
            model_path=Config.MODEL_PATH,
            metrics_path=Config.MODEL_METRICS_PATH,
            benchmark_path=Config.EXPERIMENTS_DIR / "crop_benchmark.json",
        )
        joblib.dump(FEATURE_NAMES, Config.FEATURE_INFO_PATH)
        with open(Config.FEATURE_INFO_JSON_PATH, "w", encoding="utf-8") as f:
            json.dump(FEATURE_NAMES, f, indent=2)

        from agrisathi.ml.predictor import CropPredictor
        CropPredictor.reset_instance()
        logger.info("Crop Recommendation best model: %s (test_acc=%.4f)", metrics["selected_model"], metrics["accuracy"])

    return pipeline, metrics, benchmark

"""
Shared multi-model benchmarking utilities for classification and regression modules.
Avoids duplicated CV, evaluation, and artifact-saving logic across all 4 ML modules.
"""

import time
import json
from pathlib import Path
from typing import Dict, Any, List, Optional, Tuple, Callable
import joblib
import numpy as np
import pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.model_selection import StratifiedKFold, KFold, cross_validate
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
    mean_absolute_error,
    root_mean_squared_error,
    r2_score,
)

from agrisathi.ml.preprocessing import leakage_free_split, build_tabular_preprocessor


def benchmark_classification_models(
    X: pd.DataFrame,
    y: pd.Series,
    model_specs: List[Dict[str, Any]],
    test_size: float = 0.20,
    cv_folds: int = 5,
    random_state: int = 42,
) -> Tuple[Pipeline, Dict[str, Any], List[Dict[str, Any]]]:
    """
    Train and evaluate candidate classification pipelines using leakage-free split + Stratified K-Fold CV.
    Returns (best_pipeline, best_metrics, benchmark_rows).
    """
    X_train, _, X_test, y_train, _, y_test = leakage_free_split(
        X, y, test_size=test_size, stratify=True, random_state=random_state
    )
    feature_cols = list(X.columns)
    skf = StratifiedKFold(n_splits=cv_folds, shuffle=True, random_state=random_state)

    benchmark_rows: List[Dict[str, Any]] = []
    trained_pipelines: Dict[str, Pipeline] = {}
    best_name = None
    best_f1 = -1.0
    best_report_full: Dict[str, Any] = {}

    for spec in model_specs:
        name = spec["name"]
        scale_numeric = spec.get("scale_numeric", False)
        estimator_factory: Callable[[], Any] = spec["factory"]
        hyperparams = spec.get("hyperparameters", {})

        preprocessor = build_tabular_preprocessor(feature_cols, scale_numeric=scale_numeric)
        pipeline = Pipeline([("preprocessor", preprocessor), ("model", estimator_factory())])

        t0 = time.perf_counter()
        cv_results = cross_validate(
            pipeline,
            X_train,
            y_train,
            cv=skf,
            scoring={"acc": "accuracy", "f1_macro": "f1_macro"},
            n_jobs=-1,
        )
        pipeline.fit(X_train, y_train)
        train_sec = round(time.perf_counter() - t0, 4)

        y_pred = pipeline.predict(X_test)
        acc = float(accuracy_score(y_test, y_pred))
        prec_macro = float(precision_score(y_test, y_pred, average="macro", zero_division=0))
        rec_macro = float(recall_score(y_test, y_pred, average="macro", zero_division=0))
        f1_macro = float(f1_score(y_test, y_pred, average="macro", zero_division=0))
        f1_weighted = float(f1_score(y_test, y_pred, average="weighted", zero_division=0))

        labels = sorted(list(y.unique()))
        cm = confusion_matrix(y_test, y_pred, labels=labels).tolist()
        cls_report = classification_report(y_test, y_pred, output_dict=True, zero_division=0)

        row = {
            "model_name": name,
            "hyperparameters": hyperparams,
            "cv_accuracy_mean": round(float(np.mean(cv_results["test_acc"])), 4),
            "cv_accuracy_std": round(float(np.std(cv_results["test_acc"])), 4),
            "cv_f1_macro_mean": round(float(np.mean(cv_results["test_f1_macro"])), 4),
            "test_accuracy": round(acc, 4),
            "test_precision_macro": round(prec_macro, 4),
            "test_recall_macro": round(rec_macro, 4),
            "test_f1_macro": round(f1_macro, 4),
            "test_f1_weighted": round(f1_weighted, 4),
            "train_seconds": train_sec,
            "is_baseline": bool(spec.get("is_baseline", False)),
        }
        benchmark_rows.append(row)
        trained_pipelines[name] = pipeline

        # Prefer non-baseline model unless all non-baseline models underperform
        score_key = f1_macro if not spec.get("is_baseline", False) else f1_macro - 0.5
        if score_key > best_f1:
            best_f1 = score_key
            best_name = name
            best_report_full = {
                "selected_model": name,
                "hyperparameters": hyperparams,
                "accuracy": acc,
                "precision_macro": prec_macro,
                "recall_macro": rec_macro,
                "f1_macro": f1_macro,
                "f1_weighted": f1_weighted,
                "cv_accuracy_mean": row["cv_accuracy_mean"],
                "cv_f1_macro_mean": row["cv_f1_macro_mean"],
                "sample_count": int(len(X)),
                "train_samples": int(len(X_train)),
                "test_samples": int(len(X_test)),
                "n_classes": int(len(labels)),
                "classes": labels,
                "confusion_matrix": cm,
                "classification_report": cls_report,
                "random_state": random_state,
                "cv_folds": cv_folds,
            }

    return trained_pipelines[best_name], best_report_full, benchmark_rows


def benchmark_regression_models(
    X: pd.DataFrame,
    y: pd.Series,
    model_specs: List[Dict[str, Any]],
    test_size: float = 0.20,
    cv_folds: int = 5,
    random_state: int = 42,
    strat_labels: Optional[pd.Series] = None,
    to_class: Optional[Callable[[float], str]] = None,
    select_by: str = "test",
) -> Tuple[Pipeline, Dict[str, Any], List[Dict[str, Any]]]:
    """
    Train and evaluate candidate regression pipelines using leakage-free split + K-Fold CV.

    Optional arguments for ordinal / "regress-then-bin" tasks (soil status, irrigation need):
      strat_labels: class labels used only to stratify the train/test split.
      to_class:     maps a continuous prediction to a class; adds accuracy / macro-F1 /
                    confusion matrix computed on the held-out test set.
      select_by:    "test" (legacy: lowest test RMSE) or "cv" (lowest mean CV RMSE; the test
                    set is then used only once, for reporting).
    Returns (best_pipeline, best_metrics, benchmark_rows).
    """
    if strat_labels is not None:
        X_train, _, X_test, _, _, _ = leakage_free_split(
            X, strat_labels, test_size=test_size, stratify=True, random_state=random_state
        )
        y_train, y_test = y.loc[X_train.index], y.loc[X_test.index]
        y_test_cls_true = [to_class(v) for v in y_test] if to_class else None
    else:
        X_train, _, X_test, y_train, _, y_test = leakage_free_split(
            X, y, test_size=test_size, stratify=False, random_state=random_state
        )
        y_test_cls_true = None
    feature_cols = list(X.columns)
    kf = KFold(n_splits=cv_folds, shuffle=True, random_state=random_state)

    benchmark_rows: List[Dict[str, Any]] = []
    trained_pipelines: Dict[str, Pipeline] = {}
    best_name = None
    best_rmse = float("inf")
    best_report_full: Dict[str, Any] = {}

    for spec in model_specs:
        name = spec["name"]
        scale_numeric = spec.get("scale_numeric", False)
        estimator_factory: Callable[[], Any] = spec["factory"]
        hyperparams = spec.get("hyperparameters", {})

        preprocessor = build_tabular_preprocessor(feature_cols, scale_numeric=scale_numeric)
        pipeline = Pipeline([("preprocessor", preprocessor), ("model", estimator_factory())])

        t0 = time.perf_counter()
        cv_results = cross_validate(
            pipeline,
            X_train,
            y_train,
            cv=kf,
            scoring={"neg_mae": "neg_mean_absolute_error", "neg_rmse": "neg_root_mean_squared_error", "r2": "r2"},
            n_jobs=-1,
        )
        pipeline.fit(X_train, y_train)
        train_sec = round(time.perf_counter() - t0, 4)

        y_pred = pipeline.predict(X_test)
        mae = float(mean_absolute_error(y_test, y_pred))
        rmse = float(root_mean_squared_error(y_test, y_pred))
        r2 = float(r2_score(y_test, y_pred))

        row = {
            "model_name": name,
            "hyperparameters": hyperparams,
            "cv_mae_mean": round(float(-np.mean(cv_results["test_neg_mae"])), 4),
            "cv_rmse_mean": round(float(-np.mean(cv_results["test_neg_rmse"])), 4),
            "cv_r2_mean": round(float(np.mean(cv_results["test_r2"])), 4),
            "test_mae": round(mae, 4),
            "test_rmse": round(rmse, 4),
            "test_r2": round(r2, 4),
            "train_seconds": train_sec,
            "is_baseline": bool(spec.get("is_baseline", False)),
        }
        cls_extra: Dict[str, Any] = {}
        if to_class is not None:
            y_pred_cls = [to_class(v) for v in y_pred]
            cls_labels = sorted(set(y_test_cls_true))
            row["test_accuracy"] = round(float(accuracy_score(y_test_cls_true, y_pred_cls)), 4)
            row["test_f1_macro"] = round(float(f1_score(y_test_cls_true, y_pred_cls, average="macro", zero_division=0)), 4)
            cls_extra = {
                "accuracy": row["test_accuracy"],
                "f1_macro": row["test_f1_macro"],
                "classes": cls_labels,
                "confusion_matrix": confusion_matrix(y_test_cls_true, y_pred_cls, labels=cls_labels).tolist(),
                "y_test_class_sample": y_test_cls_true[:50],
                "y_pred_class_sample": y_pred_cls[:50],
            }
        benchmark_rows.append(row)
        trained_pipelines[name] = pipeline

        crit = row["cv_rmse_mean"] if select_by == "cv" else rmse
        effective_rmse = crit if not spec.get("is_baseline", False) else crit + 1e6
        if effective_rmse < best_rmse:
            best_rmse = effective_rmse
            best_name = name
            best_report_full = {
                **cls_extra,
                "selection_criterion": "cv_rmse" if select_by == "cv" else "test_rmse",
                "selected_model": name,
                "hyperparameters": hyperparams,
                "mae": mae,
                "rmse": rmse,
                "r2": r2,
                "cv_mae_mean": row["cv_mae_mean"],
                "cv_rmse_mean": row["cv_rmse_mean"],
                "cv_r2_mean": row["cv_r2_mean"],
                "sample_count": int(len(X)),
                "train_samples": int(len(X_train)),
                "test_samples": int(len(X_test)),
                "y_test_sample": [round(float(v), 4) for v in y_test.iloc[:50]],
                "y_pred_sample": [round(float(v), 4) for v in y_pred[:50]],
                "random_state": random_state,
                "cv_folds": cv_folds,
            }

    return trained_pipelines[best_name], best_report_full, benchmark_rows


def save_module_artifacts(
    pipeline: Pipeline,
    metrics: Dict[str, Any],
    benchmark_rows: List[Dict[str, Any]],
    model_path: Path,
    metrics_path: Path,
    benchmark_path: Path,
) -> None:
    """Persist trained pipeline, metrics JSON, and benchmark comparison JSON."""
    model_path.parent.mkdir(parents=True, exist_ok=True)
    benchmark_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, model_path)
    with open(metrics_path, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)
    with open(benchmark_path, "w", encoding="utf-8") as f:
        json.dump(benchmark_rows, f, indent=2)

"""Tests for Stage 1 & Stage 2 dataset audit and leakage-free preprocessing."""

import pandas as pd
from agrisathi.data.audit import (
    inspect_schema_and_missingness,
    detect_duplicates,
    investigate_outliers,
    summarize_target_distributions,
    run_full_dataset_audit,
)
from agrisathi.ml.dataset import load_module_dataset
from agrisathi.ml.preprocessing import (
    leakage_free_split,
    build_tabular_preprocessor,
    save_preprocessing_artifacts,
)


def test_full_dataset_audit_on_real_csv():
    audit = run_full_dataset_audit()
    schema = audit["schema_and_missingness"]
    assert schema["schema_valid"] is True
    assert schema["n_rows"] == 2200
    assert schema["missing_values_total"] == 0
    assert audit["target_distributions"]["crop"]["n_classes"] == 22
    assert audit["duplicates"]["exact_duplicate_rows"] == 0
    assert "N" in audit["outliers"]["iqr_outlier_counts"]


def test_leakage_free_split_and_preprocessor(tmp_path):
    for mod in ("crop", "soil", "irrigation", "fertilizer"):
        X, y = load_module_dataset(mod)
        stratify = mod != "fertilizer"
        X_tr, X_val, X_te, y_tr, y_val, y_te = leakage_free_split(
            X, y, test_size=0.2, val_size=0.1, stratify=stratify, random_state=42
        )
        assert len(X_tr) + len(X_val) + len(X_te) == len(X)
        assert set(X_tr.index).isdisjoint(set(X_te.index))

        prep = build_tabular_preprocessor(list(X.columns), scale_numeric=True)
        Xt_tr = prep.fit_transform(X_tr)
        Xt_te = prep.transform(X_te)
        assert Xt_tr.shape[1] == Xt_te.shape[1]

    audit = run_full_dataset_audit()
    report = save_preprocessing_artifacts(
        audit,
        train_records=1760,
        test_records=440,
        audit_path=tmp_path / "audit.json",
        report_path=tmp_path / "prep.json",
    )
    assert report.leakage_free_verified is True
    assert (tmp_path / "audit.json").exists()
    assert (tmp_path / "prep.json").exists()

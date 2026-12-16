"""
Paper Experiments Runner (Paper Section V.B - V.E).
Executes:
1. Stage 1 & 2 Dataset Audit & Leakage-Free Preprocessing Report
2. Multi-model CV + Test Benchmarks across all 4 modules (Soil, Crop, Irrigation, Fertilizer)
3. XAI (SHAP & LIME) stability & fidelity evaluations on representative test samples
4. Software/Hardware environment capture
"""

import json
import platform
import sys
from datetime import datetime, timezone
from typing import Dict, Any
import sklearn
import shap
import pandas as pd
import numpy as np

from agrisathi.config import Config
from agrisathi.data.audit import run_full_dataset_audit
from agrisathi.ml.dataset import load_module_dataset
from agrisathi.ml.preprocessing import save_preprocessing_artifacts
from agrisathi.ml.modules.soil import train_and_benchmark_soil
from agrisathi.ml.modules.crop import train_and_benchmark_crop
from agrisathi.ml.modules.irrigation import train_and_benchmark_irrigation
from agrisathi.ml.modules.fertilizer import train_and_benchmark_fertilizer
from agrisathi.xai.stability import evaluate_xai_stability
from agrisathi.xai.lime_explainer import explain_module_lime
from agrisathi.xai.shap_explainer import explain_module_shap
from agrisathi.experiments.tables import export_paper_tables
from agrisathi.experiments.plots import export_paper_plots


def capture_environment_metadata() -> Dict[str, Any]:
    """Record computing environment, library versions, and random seed (Paper Section V.B)."""
    return {
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "python_version": sys.version.split()[0],
        "platform": platform.platform(),
        "processor": platform.processor() or platform.machine(),
        "random_state": 42,
        "libraries": {
            "scikit-learn": sklearn.__version__,
            "shap": shap.__version__,
            "pandas": pd.__version__,
            "numpy": np.__version__,
        },
    }


def run_all_experiments(
    random_state: int = 42,
    save_artifacts: bool = True,
) -> Dict[str, Any]:
    """Execute the full experimental suite and export metrics, tables, and plots."""
    Config.ensure_directories()

    # 1. Stage 1 & 2 Audit
    audit = run_full_dataset_audit()
    n_rows = audit["schema_and_missingness"]["n_rows"]
    test_records = int(round(n_rows * 0.20))
    train_records = n_rows - test_records
    prep_contract = save_preprocessing_artifacts(
        audit_report=audit,
        train_records=train_records,
        test_records=test_records,
        random_state=random_state,
    )

    # 2. Train & Benchmark all 4 modules
    soil_pipe, soil_m, soil_b = train_and_benchmark_soil(random_state=random_state, save_artifacts=save_artifacts)
    crop_pipe, crop_m, crop_b = train_and_benchmark_crop(random_state=random_state, save_artifacts=save_artifacts)
    irr_pipe, irr_m, irr_b = train_and_benchmark_irrigation(random_state=random_state, save_artifacts=save_artifacts)
    fert_pipe, fert_m, fert_b = train_and_benchmark_fertilizer(random_state=random_state, save_artifacts=save_artifacts)

    # 3. XAI Evaluation (SHAP & LIME stability + local fidelity on representative instance)
    xai_eval: Dict[str, Any] = {}
    for mod, pipe, metrics in [
        ("soil", soil_pipe, soil_m),
        ("crop", crop_pipe, crop_m),
        ("irrigation", irr_pipe, irr_m),
        ("fertilizer", fert_pipe, fert_m),
    ]:
        X_mod, y_mod = load_module_dataset(mod)
        sample_df = X_mod.iloc[[0]]
        target_lbl = None if (mod == "fertilizer" or "rmse" in metrics) else str(y_mod.iloc[0])

        shap_res = explain_module_shap(pipe, sample_df, module=mod, target_label=target_lbl, top_k=5, background_samples=50)
        lime_res = explain_module_lime(pipe, sample_df, module=mod, target_label=target_lbl, top_k=5, num_samples=300)
        shap_stab = evaluate_xai_stability(pipe, sample_df, module=mod, method="SHAP", target_label=target_lbl, top_k=5, n_perturbations=3)
        lime_stab = evaluate_xai_stability(pipe, sample_df, module=mod, method="LIME", target_label=target_lbl, top_k=5, n_perturbations=2)

        xai_eval[mod] = {
            "shap_explainer_type": shap_res["explainer_type"],
            "shap_background_samples": shap_res["background_samples"],
            "shap_top_features": shap_res["contributions"][:5],
            "lime_local_fidelity_r2": lime_res["local_fidelity_r2"],
            "lime_top_features": lime_res["contributions"][:5],
            "shap_stability": shap_stab,
            "lime_stability": lime_stab,
        }

    summary = {
        "environment": capture_environment_metadata(),
        "preprocessing": prep_contract.model_dump(),
        "modules": {
            "soil": {"metrics": soil_m, "benchmark": soil_b},
            "crop": {"metrics": crop_m, "benchmark": crop_b},
            "irrigation": {"metrics": irr_m, "benchmark": irr_b},
            "fertilizer": {"metrics": fert_m, "benchmark": fert_b},
        },
        "xai_evaluation": xai_eval,
    }

    if save_artifacts:
        with open(Config.EXPERIMENTS_SUMMARY_PATH, "w", encoding="utf-8") as f:
            json.dump(summary, f, indent=2)
        export_paper_tables(summary, Config.TABLES_DIR)
        export_paper_plots(summary, Config.PLOTS_DIR)

    return summary

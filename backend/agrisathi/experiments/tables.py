"""
Paper Results Tables Exporter (CSV and Markdown) for Section V.A & V.E.
"""

from pathlib import Path
from typing import Dict, Any
import pandas as pd


def _df_to_markdown(df: pd.DataFrame) -> str:
    """Render a DataFrame as a GitHub-flavored Markdown table without requiring tabulate."""
    headers = [str(c) for c in df.columns]
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join(["---"] * len(headers)) + " |",
    ]
    for _, row in df.iterrows():
        cells = [str(row[c]).replace("\n", " ") for c in df.columns]
        lines.append("| " + " | ".join(cells) + " |")
    return "\n".join(lines) + "\n"


def export_paper_tables(summary: Dict[str, Any], tables_dir: Path) -> None:
    """Export Dataset Description, Model Comparison, and XAI Evaluation tables."""
    tables_dir.mkdir(parents=True, exist_ok=True)
    modules = summary.get("modules", {})

    # 1. Results Table (Section V.E)
    results_rows = []
    for mod_key, mod_data in modules.items():
        m = mod_data.get("metrics", {})
        if "rmse" in m:
            score_str = f"MAE={m.get('mae', 0):.3f}, RMSE={m.get('rmse', 0):.3f}, R²={m.get('r2', 0):.3f}"
            if "accuracy" in m:
                score_str += f"; class Acc={m.get('accuracy', 0):.4f}, F1={m.get('f1_macro', 0):.4f}"
        else:
            score_str = f"Acc={m.get('accuracy', 0):.4f}, F1={m.get('f1_macro', 0):.4f}"
        results_rows.append({
            "Task": mod_key.replace("_", " ").title(),
            "Selected_Model": m.get("selected_model", "N/A"),
            "Test_Metrics": score_str,
            "CV_Folds": m.get("cv_folds", 5),
            "Train_Test_Split": f"{m.get('train_samples', 0)} / {m.get('test_samples', 0)}",
            "Target_Definition": m.get("target_definition", ""),
        })

    df_results = pd.DataFrame(results_rows)
    df_results.to_csv(tables_dir / "results_summary.csv", index=False)
    (tables_dir / "results_summary.md").write_text(_df_to_markdown(df_results), encoding="utf-8")

    # 2. Per-Module Benchmark Tables
    for mod_key, mod_data in modules.items():
        bench = mod_data.get("benchmark", [])
        if bench:
            df_b = pd.DataFrame(bench)
            df_b.to_csv(tables_dir / f"{mod_key}_benchmark.csv", index=False)
            (tables_dir / f"{mod_key}_benchmark.md").write_text(_df_to_markdown(df_b), encoding="utf-8")

    # 3. XAI Evaluation Table (Section V.D)
    xai_rows = []
    for mod_key, x_data in summary.get("xai_evaluation", {}).items():
        s_stab = x_data.get("shap_stability", {})
        l_stab = x_data.get("lime_stability", {})
        xai_rows.append({
            "Module": mod_key.title(),
            "SHAP_Explainer": x_data.get("shap_explainer_type", "N/A"),
            "SHAP_Bg_Samples": x_data.get("shap_background_samples", 0),
            "SHAP_Jaccard": s_stab.get("top_k_jaccard", 0.0),
            "SHAP_Rank_Corr": s_stab.get("rank_correlation", 0.0),
            "LIME_Fidelity_R2": x_data.get("lime_local_fidelity_r2", 0.0),
            "LIME_Jaccard": l_stab.get("top_k_jaccard", 0.0),
        })

    df_xai = pd.DataFrame(xai_rows)
    df_xai.to_csv(tables_dir / "xai_evaluation.csv", index=False)
    (tables_dir / "xai_evaluation.md").write_text(_df_to_markdown(df_xai), encoding="utf-8")

"""
Publication-Ready Plots Generator (Paper Fig. 3 & Section V.E):
- Per-model metric comparison charts for all 4 modules
- Confusion matrices for classification modules
- Predicted-vs-Observed & Residual plots for Fertilizer regression
- SHAP & LIME local explanation plots
"""

from pathlib import Path
from typing import Dict, Any
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

from agrisathi.xai.plots import save_local_contributions_plot


def export_paper_plots(summary: Dict[str, Any], plots_dir: Path) -> None:
    """Generate all experimental plots from real test-set results."""
    plots_dir.mkdir(parents=True, exist_ok=True)
    modules = summary.get("modules", {})

    # 1. Per-model metric comparison charts (Fig. 3 style)
    for mod_key, mod_data in modules.items():
        bench = mod_data.get("benchmark", [])
        if not bench:
            continue
        names = [b["model_name"] for b in bench]
        is_reg = mod_key == "fertilizer"
        metric_key = "test_rmse" if is_reg else "test_accuracy"
        ylabel = "Test RMSE (lower is better)" if is_reg else "Test Accuracy"
        vals = [float(b.get(metric_key, 0.0)) for b in bench]

        fig, ax = plt.subplots(figsize=(8.5, 4.5), dpi=150)
        colors = ["#90a4ae" if b.get("is_baseline") else "#2e7d32" for b in bench]
        bars = ax.bar(names, vals, color=colors)
        ax.set_title(f"{mod_key.title()} Module — Model Performance Comparison", fontsize=11, fontweight="bold")
        ax.set_ylabel(ylabel, fontsize=9)
        ax.tick_params(axis="x", rotation=22, labelsize=8)
        if not is_reg:
            ax.set_ylim(0.0, 1.08)
        for bar, v in zip(bars, vals):
            ax.text(bar.get_x() + bar.get_width() / 2.0, v, f"{v:.3f}", ha="center", va="bottom", fontsize=8)
        ax.grid(axis="y", linestyle="--", alpha=0.4)
        fig.tight_layout()
        fig.savefig(plots_dir / f"{mod_key}_model_comparison.png", bbox_inches="tight")
        plt.close(fig)

        # 2. Confusion matrix for classification modules
        m = mod_data.get("metrics", {})
        if not is_reg and "confusion_matrix" in m:
            cm = np.asarray(m["confusion_matrix"], dtype=float)
            classes = m.get("classes", [])
            fig, ax = plt.subplots(figsize=(7 if len(classes) > 5 else 5, 6 if len(classes) > 5 else 4.5), dpi=150)
            im = ax.imshow(cm, cmap="Greens")
            ax.set_title(f"{mod_key.title()} Confusion Matrix ({m.get('selected_model', '')})", fontsize=10, fontweight="bold")
            ax.set_xlabel("Predicted", fontsize=9)
            ax.set_ylabel("True", fontsize=9)
            if len(classes) <= 10:
                ax.set_xticks(range(len(classes)))
                ax.set_xticklabels(classes, rotation=30, ha="right", fontsize=8)
                ax.set_yticks(range(len(classes)))
                ax.set_yticklabels(classes, fontsize=8)
            fig.colorbar(im, ax=ax, fraction=0.046, pad=0.04)
            fig.tight_layout()
            fig.savefig(plots_dir / f"{mod_key}_confusion_matrix.png", bbox_inches="tight")
            plt.close(fig)

        # 3. Predicted vs Observed & Residuals for Fertilizer regression
        if is_reg and "y_test_sample" in m and "y_pred_sample" in m:
            y_t = np.asarray(m["y_test_sample"], dtype=float)
            y_p = np.asarray(m["y_pred_sample"], dtype=float)
            fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4.2), dpi=150)
            ax1.scatter(y_t, y_p, alpha=0.75, color="#2e7d32")
            lims = [min(y_t.min(), y_p.min()), max(y_t.max(), y_p.max())]
            ax1.plot(lims, lims, "k--", lw=1)
            ax1.set_title("Fertilizer: Observed vs Predicted", fontsize=10, fontweight="bold")
            ax1.set_xlabel("Observed (dataset units)")
            ax1.set_ylabel("Predicted (dataset units)")

            residuals = y_t - y_p
            ax2.scatter(y_p, residuals, alpha=0.75, color="#1565c0")
            ax2.axhline(0.0, color="black", linestyle="--", lw=1)
            ax2.set_title("Fertilizer: Residual Plot", fontsize=10, fontweight="bold")
            ax2.set_xlabel("Predicted")
            ax2.set_ylabel("Residual (Observed - Predicted)")
            fig.tight_layout()
            fig.savefig(plots_dir / "fertilizer_observed_vs_predicted.png", bbox_inches="tight")
            plt.close(fig)

    # 4. XAI Local Plots (SHAP & LIME)
    for mod_key, x_data in summary.get("xai_evaluation", {}).items():
        if x_data.get("shap_top_features"):
            save_local_contributions_plot(
                x_data["shap_top_features"],
                title=f"{mod_key.title()} — Local SHAP Contributions",
                output_path=plots_dir / f"{mod_key}_shap_local.png",
                xlabel="SHAP value (phi_i)",
            )
        if x_data.get("lime_top_features"):
            save_local_contributions_plot(
                x_data["lime_top_features"],
                title=f"{mod_key.title()} — Local LIME Weights (R²={x_data.get('lime_local_fidelity_r2', 0):.3f})",
                output_path=plots_dir / f"{mod_key}_lime_local.png",
                xlabel="LIME local weight",
            )

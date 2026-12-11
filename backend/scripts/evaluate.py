#!/usr/bin/env python3
"""
CLI script to run the complete Paper Experiments suite:
4-module benchmarks, SHAP/LIME stability evaluations, tables, and plots.
"""

from agrisathi.config import Config
from agrisathi.experiments.runner import run_all_experiments


def main():
    print("=== AgriSathi Full Experimental Evaluation Suite ===")
    summary = run_all_experiments(save_artifacts=True)
    for mod_key, mod_data in summary["modules"].items():
        m = mod_data["metrics"]
        if mod_key == "fertilizer":
            print(f"[{mod_key.upper()}] {m['selected_model']} -> MAE={m['mae']:.3f}, RMSE={m['rmse']:.3f}, R2={m['r2']:.4f}")
        else:
            print(f"[{mod_key.upper()}] {m['selected_model']} -> Acc={m['accuracy']:.4f}, F1={m['f1_macro']:.4f}")
    print(f"Tables exported to: {Config.TABLES_DIR}")
    print(f"Plots exported to:  {Config.PLOTS_DIR}")
    print(f"Summary saved to:   {Config.EXPERIMENTS_SUMMARY_PATH}")


if __name__ == "__main__":
    main()

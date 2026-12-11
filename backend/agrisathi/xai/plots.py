"""
Publication-ready XAI Plot Generators (SHAP local/global & LIME local bar plots).
"""

from pathlib import Path
from typing import Dict, Any, List
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt


def save_local_contributions_plot(
    contributions: List[Dict[str, Any]],
    title: str,
    output_path: Path,
    xlabel: str = "Contribution",
) -> Path:
    """Save horizontal bar chart of SHAP or LIME local feature contributions."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    items = list(reversed(contributions[:8]))
    labels = [item.get("feature", item.get("raw_name", "")) for item in items]
    values = [float(item.get("contribution", item.get("shap_value", 0.0))) for item in items]
    colors = ["#2e7d32" if v >= 0 else "#c62828" for v in values]

    fig, ax = plt.subplots(figsize=(8, 4.5), dpi=150)
    ax.barh(labels, values, color=colors)
    ax.axvline(0.0, color="#333333", linewidth=0.9)
    ax.set_title(title, fontsize=11, fontweight="bold")
    ax.set_xlabel(xlabel, fontsize=9)
    ax.grid(axis="x", linestyle="--", alpha=0.4)
    fig.tight_layout()
    fig.savefig(output_path, bbox_inches="tight")
    plt.close(fig)
    return output_path

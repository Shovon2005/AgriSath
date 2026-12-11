"""
Training script for AgriSathi crop recommendation model.
Delegates to the multi-model benchmark in agrisathi.ml.modules.crop while
preserving the backward-compatible train_and_evaluate() interface.
"""

from agrisathi.ml.modules.crop import train_and_benchmark_crop


def train_and_evaluate(
    test_size: float = 0.20,
    random_state: int = 42,
    save_artifacts: bool = True,
):
    """Train and benchmark crop recommendation models and save best artifacts."""
    pipeline, metrics, _ = train_and_benchmark_crop(
        test_size=test_size,
        cv_folds=5,
        random_state=random_state,
        save_artifacts=save_artifacts,
    )
    return pipeline, metrics


if __name__ == "__main__":
    train_and_evaluate()

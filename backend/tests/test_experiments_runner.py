"""Tests for Paper Experiments runner, tables, and plots."""

from agrisathi.config import Config
from agrisathi.experiments.runner import capture_environment_metadata


def test_environment_metadata_capture():
    env = capture_environment_metadata()
    assert "python_version" in env
    assert "scikit-learn" in env["libraries"]
    assert "shap" in env["libraries"]


def test_generated_experiment_artifacts_exist():
    assert Config.DATASET_AUDIT_PATH.exists()
    assert Config.PREPROCESSING_REPORT_PATH.exists()
    assert Config.SOIL_MODEL_PATH.exists()
    assert Config.MODEL_PATH.exists()
    assert Config.IRRIGATION_MODEL_PATH.exists()
    assert Config.FERTILIZER_MODEL_PATH.exists()

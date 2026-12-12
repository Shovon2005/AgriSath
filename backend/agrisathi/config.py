"""
Configuration management for AgriSathi.
Resolves paths dynamically relative to project root.
"""

import os
from pathlib import Path


class Config:
    # Project root directory
    BASE_DIR = Path(__file__).resolve().parent.parent

    # Data paths
    DATA_DIR = BASE_DIR / "data"
    DATASET_PATH = BASE_DIR / "Crop_recommendationV2.csv"
    CROP_PROFILES_PATH = DATA_DIR / "crop_agronomic_profiles.json"
    AGRONOMIC_RULES_PATH = DATA_DIR / "agronomic_rules.json"
    REGIONAL_WEATHER_PATH = DATA_DIR / "regional_weather_baselines.json"
    SCENARIOS_PATH = DATA_DIR / "farm_scenarios.json"
    HISTORY_DB_PATH = DATA_DIR / "history.db"

    # Open-Meteo Weather API (free, reliable, no API key required)
    WEATHER_API_BASE_URL = os.getenv("WEATHER_API_BASE_URL", "https://api.open-meteo.com/v1/forecast")
    GEOCODING_API_BASE_URL = os.getenv("GEOCODING_API_BASE_URL", "https://geocoding-api.open-meteo.com/v1/search")

    # Model & Experiment paths
    MODEL_DIR = BASE_DIR / "model"
    MODEL_PATH = MODEL_DIR / "crop_model.pkl"
    SOIL_MODEL_PATH = MODEL_DIR / "soil_model.pkl"
    IRRIGATION_MODEL_PATH = MODEL_DIR / "irrigation_model.pkl"
    FERTILIZER_MODEL_PATH = MODEL_DIR / "fertilizer_model.pkl"

    FEATURE_INFO_PATH = MODEL_DIR / "feature_info.pkl"
    FEATURE_INFO_JSON_PATH = MODEL_DIR / "feature_info.json"
    MODEL_METRICS_PATH = MODEL_DIR / "metrics.json"
    SOIL_METRICS_PATH = MODEL_DIR / "soil_metrics.json"
    IRRIGATION_METRICS_PATH = MODEL_DIR / "irrigation_metrics.json"
    FERTILIZER_METRICS_PATH = MODEL_DIR / "fertilizer_metrics.json"

    EXPERIMENTS_DIR = MODEL_DIR / "experiments"
    PLOTS_DIR = EXPERIMENTS_DIR / "plots"
    XAI_DIR = EXPERIMENTS_DIR / "xai"
    TABLES_DIR = EXPERIMENTS_DIR / "tables"
    DATASET_AUDIT_PATH = EXPERIMENTS_DIR / "dataset_audit.json"
    PREPROCESSING_REPORT_PATH = EXPERIMENTS_DIR / "preprocessing_report.json"
    EXPERIMENTS_SUMMARY_PATH = EXPERIMENTS_DIR / "experiments_summary.json"

    # Web & App Settings
    SECRET_KEY = os.getenv("SECRET_KEY", "agrisathi-dev-only-change-me")
    DEBUG = os.getenv("FLASK_DEBUG", "False").lower() in ("true", "1", "yes")
    HOST = os.getenv("FLASK_HOST", "127.0.0.1")
    PORT = int(os.getenv("FLASK_PORT", "5001"))
    # Comma-separated allow-list. Set CORS_ORIGINS=* to allow any origin (not recommended).
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
        if origin.strip()
    ]

    # Logging
    LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")

    @classmethod
    def ensure_directories(cls):
        """Ensure necessary runtime directories exist."""
        cls.MODEL_DIR.mkdir(parents=True, exist_ok=True)
        cls.DATA_DIR.mkdir(parents=True, exist_ok=True)
        cls.EXPERIMENTS_DIR.mkdir(parents=True, exist_ok=True)
        cls.PLOTS_DIR.mkdir(parents=True, exist_ok=True)
        cls.XAI_DIR.mkdir(parents=True, exist_ok=True)
        cls.TABLES_DIR.mkdir(parents=True, exist_ok=True)


class DevelopmentConfig(Config):
    DEBUG = True


class TestingConfig(Config):
    TESTING = True
    DEBUG = False


class ProductionConfig(Config):
    DEBUG = False


config = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
    "default": DevelopmentConfig,
}

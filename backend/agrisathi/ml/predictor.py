"""
High-precision crop prediction service.
"""

from typing import Dict, Any
from pathlib import Path
import threading
import joblib
import pandas as pd

from agrisathi.config import Config
from agrisathi.core.exceptions import ModelNotFoundError, PredictionError
from agrisathi.core.schemas import (
    FEATURE_NAMES,
    canonical_soil_type,
    canonical_growth_stage,
    canonical_water_source,
)
from agrisathi.ml.explain import (
    explain_local_prediction,
    explain_with_lime,
    generate_shap_waterfall,
    get_tree_explainer,
    _canonicalize_df,
    XAI_CAVEATS,
)
from agrisathi.utils.logger import get_logger

logger = get_logger("agrisathi.ml.predictor")


class CropPredictor:
    """Thread-safe prediction service with lazy artifact loading."""

    _instance = None
    _lock = threading.Lock()

    def __new__(cls, *args, **kwargs):
        if not cls._instance:
            with cls._lock:
                if not cls._instance:
                    cls._instance = super().__new__(cls)
                    cls._instance._initialized = False
        return cls._instance

    def __init__(self, model_path: Path = None):
        if self._initialized:
            return
        self.model_path = model_path or Config.MODEL_PATH
        self.pipeline = None
        self._load_model()
        self._initialized = True

    @classmethod
    def reset_instance(cls):
        """Reset the singleton instance (useful for testing and artifact reloading)."""
        with cls._lock:
            cls._instance = None
        from agrisathi.ml.explain import reset_explainer_cache
        reset_explainer_cache()

    def reload(self, model_path: Path = None):
        """Reload the model pipeline from disk."""
        if model_path:
            self.model_path = model_path
        self._load_model()
        from agrisathi.ml.explain import reset_explainer_cache
        reset_explainer_cache()

    def _load_model(self):
        if not self.model_path.exists():
            raise ModelNotFoundError(
                f"Trained model artifact not found at {self.model_path}. Please run training first."
            )
        try:
            self.pipeline = joblib.load(self.model_path)
            logger.info("Successfully loaded crop recommendation model from %s", self.model_path)
        except Exception as e:
            raise ModelNotFoundError(f"Failed loading model artifact: {e}") from e

    def predict(self, sanitized_data: Dict[str, Any], top_k: int = 5) -> Dict[str, Any]:
        """
        Execute prediction, class probability ranking, and local explainability.
        """
        if self.pipeline is None:
            self._load_model()

        try:
            # Prepare row formatted with string categoricals expected by pipeline
            row = {}
            for col in FEATURE_NAMES:
                val = sanitized_data[col]
                if col == "soil_type":
                    val = canonical_soil_type(val)
                elif col == "growth_stage":
                    val = canonical_growth_stage(val)
                elif col == "water_source_type":
                    val = canonical_water_source(val)
                row[col] = val

            input_df = pd.DataFrame([row], columns=FEATURE_NAMES)

            # AI Prediction
            predicted_crop = self.pipeline.predict(input_df)[0]

            # Probabilities
            probs = self.pipeline.predict_proba(input_df)[0]
            classes = self.pipeline.classes_

            prob_pairs = [
                {
                    "crop": str(crop),
                    "probability": float(prob),
                    "percentage": round(float(prob) * 100, 1),
                }
                for crop, prob in zip(classes, probs)
            ]
            prob_pairs.sort(key=lambda x: x["probability"], reverse=True)
            for idx, p in enumerate(prob_pairs, start=1):
                p["rank"] = idx

            top_probabilities = prob_pairs[:top_k]
            top_three = prob_pairs[:3]

            # Primary confidence
            confidence = top_probabilities[0]["percentage"] if top_probabilities else 100.0

            # Local Explainability (SHAP computed once)
            explanation = None
            try:
                preprocessor = self.pipeline.named_steps["preprocessor"]
                rf_model = self.pipeline.named_steps["model"]
                Xt = preprocessor.transform(_canonicalize_df(input_df))
                explanation = get_tree_explainer(rf_model)(Xt)
            except Exception:
                explanation = None

            explanations = explain_local_prediction(
                pipeline=self.pipeline,
                input_df=input_df,
                predicted_crop=predicted_crop,
                top_k=top_k,
                explanation=explanation,
            )

            # SHAP Waterfall data and narrative
            waterfall = generate_shap_waterfall(
                pipeline=self.pipeline,
                input_df=input_df,
                predicted_crop=predicted_crop,
                top_k=top_k,
                farm_data=sanitized_data,
                explanation=explanation,
            )

            model_step = self.pipeline.named_steps.get("model") if hasattr(self.pipeline, "named_steps") else self.pipeline
            model_name = type(model_step).__name__

            try:
                lime_explanation = explain_with_lime(
                    pipeline=self.pipeline,
                    input_df=input_df,
                    predicted_crop=predicted_crop,
                    top_k=top_k,
                )
            except Exception as lime_exc:
                logger.warning("LIME explanation skipped: %s", lime_exc)
                lime_explanation = None

            return {
                "recommended_crop": predicted_crop,
                "confidence": confidence,
                "model_name": model_name,
                "caveat": (
                    "Data-driven recommendation learned from benchmark tabular soil/climate features; "
                    "not a guaranteed yield-maximizing or field-validated prescription."
                ),
                "probabilities": top_probabilities,
                "top_three": top_three,
                "important_features": explanations,
                "waterfall": waterfall,
                "lime_explanation": lime_explanation,
                "xai_caveats": XAI_CAVEATS,
                "explanation_narrative": waterfall.get("natural_language_explanation", ""),
                "input_data": sanitized_data,
            }
        except Exception as e:
            logger.error("Inference failed: %s", e, exc_info=True)
            raise PredictionError(f"Prediction engine failed: {e}") from e

    def predict_soil(self, sanitized_data: Dict[str, Any]) -> Dict[str, Any]:
        """Run Stage 3 Soil Assessment ML inference."""
        from agrisathi.advisory.soil import predict_soil_ml_status
        return predict_soil_ml_status(sanitized_data)

    def predict_irrigation(self, sanitized_data: Dict[str, Any]) -> Dict[str, Any]:
        """Run Stage 4b Smart Irrigation ML inference."""
        from agrisathi.advisory.irrigation import predict_irrigation_ml_need
        return predict_irrigation_ml_need(sanitized_data)

    def predict_fertilizer(self, sanitized_data: Dict[str, Any]) -> Dict[str, Any]:
        """Run Stage 4c Fertilizer Recommendation ML inference."""
        from agrisathi.advisory.fertilizer import predict_fertilizer_ml_usage
        return predict_fertilizer_ml_usage(sanitized_data)


def get_predictor() -> CropPredictor:
    """Convenience getter for singleton predictor."""
    return CropPredictor()

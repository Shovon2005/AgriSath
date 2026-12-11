# Paper-to-Codebase Traceability Matrix

This document maps every architectural layer, module, mathematical formulation, and experimental table/plot in the research manuscript:
> *"An Explainable AI-Driven Intelligent Decision Support Framework for Integrated Soil Assessment, Smart Irrigation, and Crop-Fertilizer Recommendation in Precision Agriculture"*
to exact files, functions, datasets, and generated artifacts in **AgriSathi**.

---

## 1. Six-Stage Proposed AI Workflow (Paper Section III.I & Fig. 1–2)

| Stage | Paper Layer | Implementation Files | Typed Contract |
|---|---|---|---|
| **1. Data Collection** | Input Data Layer | `backend/agrisathi/core/schemas.py`, `backend/agrisathi/core/validator.py`, `backend/agrisathi/data/audit.py` | `InputDataContract` |
| **2. Preprocessing** | Data Preprocessing Layer | `backend/agrisathi/ml/preprocessing.py`, `backend/scripts/audit_data.py` | `PreprocessingReportContract` |
| **3. Soil Assessment** | Soil Assessment Module | `backend/agrisathi/ml/modules/soil.py`, `backend/agrisathi/advisory/soil.py` | `SoilAssessmentContract` |
| **4. ML Predictions** | Crop, Irrigation, Fertilizer Modules | `backend/agrisathi/ml/modules/crop.py`, `irrigation.py`, `fertilizer.py`, `backend/agrisathi/ml/predictor.py` | `CropRecommendationContract`, `IrrigationDecisionContract`, `FertilizerRecommendationContract` |
| **5. Explainability** | SHAP + LIME + Stability | `backend/agrisathi/xai/shap_explainer.py`, `lime_explainer.py`, `stability.py`, `facade.py` | `ExplainabilityContract` |
| **6. Decision Support** | Integrated Advisory & Conflict Flagging | `backend/agrisathi/advisory/engine.py`, `conflicts.py`, `frontend/src/app/result/page.tsx`, `frontend/src/app/benchmarks/page.tsx` | `DecisionSupportContract`, `ConflictFlag`, `WorkflowStageStatus` |

---

## 2. Dataset Audit & Experimental Results (Paper Section V.A – V.E)

- **Dataset**: `backend/Crop_recommendationV2.csv` (2,200 records, 22 input features + `label`, 0 missing values, 0 exact duplicates).
- **Train/Test Split**: Stratified 80/20 (`1760 / 440`, `random_state=42`) performed **before** any preprocessing fit (`leakage_free_split`).
- **Generated Reports**:
  - `backend/model/experiments/dataset_audit.json`
  - `backend/model/experiments/preprocessing_report.json`
  - `backend/model/experiments/experiments_summary.json`
  - `backend/model/experiments/tables/*.csv` and `*.md`
  - `backend/model/experiments/plots/*.png`

### Measured Test-Set Results (from `backend/model/experiments/tables/results_summary.md`)

| Task | Selected Model | Test Metrics | CV Folds | Split | Target Definition |
|---|---|---|---|---|---|
| **Soil Assessment** | `DecisionTreeClassifier` | Acc = 0.9864, F1 = 0.9835 | 5 | 1760 / 440 | Indicator-based soil status (`Low`/`Moderate`/`Optimal`) from NPK, pH, OM, moisture |
| **Crop Recommendation** | `RandomForestClassifier` | Acc = 1.0000, F1 = 1.0000 | 5 | 1760 / 440 | 22-class crop label from soil and climatic attributes |
| **Smart Irrigation** | `DecisionTreeClassifier` | Acc = 0.3636, F1 = 0.3624 | 5 | 1760 / 440 | Static-dataset irrigation need (`Low`/`Moderate`/`High`) from `irrigation_frequency`; not a real-time ET/Kc controller |
| **Fertilizer Usage** | `Ridge` | MAE = 37.933, RMSE = 43.379, R² = -0.012 | 5 | 1760 / 440 | Dataset `fertilizer_usage` regression; not a field-calibrated quantitative application rate |

### Measured XAI Evaluation (from `backend/model/experiments/tables/xai_evaluation.md`)

| Module | SHAP Explainer | Bg Samples | SHAP Top-k Jaccard | SHAP Rank Corr | LIME Fidelity R² | LIME Top-k Jaccard |
|---|---|---|---|---|---|---|
| **Soil** | `TreeExplainer` | 50 | 1.0000 | 1.0000 | 0.1573 | 0.4286 |
| **Crop** | `TreeExplainer` | 50 | 1.0000 | 0.9442 | 0.4035 | 0.8334 |
| **Irrigation** | `TreeExplainer` | 50 | 0.3691 | 0.8736 | 0.0405 | 0.1805 |
| **Fertilizer** | `LinearExplainer` | 50 | 1.0000 | 0.9870 | 0.2735 | 0.4286 |

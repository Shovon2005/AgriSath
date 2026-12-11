# AgriSathi Paper-Aligned Codebase Restructuring Plan (115 Steps)

This plan restructures **AgriSathi** to align 1-to-1 with the research paper:
> *"An Explainable AI-Driven Intelligent Decision Support Framework for Integrated Soil Assessment, Smart Irrigation, and Crop-Fertilizer Recommendation in Precision Agriculture"*

Every step is atomic, verifiable, and followed by a git commit on the current branch (`main`).

---

## Phase 1: Repository & Environment Alignment (Steps 1–10)
1. Save this 115-step plan to `docs/plans/04_paper_aligned_restructuring_plan.md`.
2. Fix `backend/pyproject.toml` package metadata so `uv`/PEP-517 builds succeed cleanly.
3. Add `lime` and `pydantic` to `pyproject.toml` and `requirements.txt` and sync `uv.lock`.
4. Consolidate root-level legacy entrypoints (`app.py`, `explain.py`, `recommendation.py`, `train_model.py`) as clean shims pointing to `backend/`.
5. Update `backend/agrisathi/__init__.py` and `config.py` with paths for all 4 ML modules (`soil_model.pkl`, `crop_model.pkl`, `irrigation_model.pkl`, `fertilizer_model.pkl`), `experiments/`, `plots/`, and `xai/` artifacts.
6. Create `agrisathi/contracts/` package for explicit inter-module data contracts (Paper Section III.H).
7. Define `InputDataContract` and `PreprocessingReportContract` in `agrisathi/contracts/data_contracts.py`.
8. Define `SoilAssessmentContract`, `CropRecommendationContract`, `IrrigationDecisionContract`, and `FertilizerRecommendationContract` in `agrisathi/contracts/module_contracts.py`.
9. Define `ExplainabilityContract` and `DecisionSupportContract` in `agrisathi/contracts/decision_contracts.py`.
10. Write unit tests for all typed data contracts in `backend/tests/test_contracts.py`.

## Phase 2: Stage 1 & Stage 2 — Input Data Layer & Leakage-Free Preprocessing (Steps 11–22)
11. Create `agrisathi/data/audit.py` for dataset provenance, schema validation, unit documentation, and missingness analysis.
12. Implement duplicate and near-duplicate row detection in `agrisathi/data/audit.py`.
13. Implement outlier investigation (IQR and Z-score bounds reporting) without silent mutation in `agrisathi/data/audit.py`.
14. Implement class-balance and target-distribution reporting for Crop, Soil, Irrigation, and Fertilizer targets in `agrisathi/data/audit.py`.
15. Refactor `agrisathi/ml/dataset.py` to support multi-target dataset extraction (`crop`, `soil_fertility`, `irrigation_need`, `fertilizer_usage`) from `Crop_recommendationV2.csv`.
16. Create `agrisathi/ml/preprocessing.py` with leakage-free train/val/test splitting BEFORE any data-dependent preprocessing fit.
17. Implement `build_tabular_preprocessor` in `agrisathi/ml/preprocessing.py` supporting `StandardScaler` (for linear/KNN/SVM) and passthrough (for trees) + `OneHotEncoder`.
18. Add JSON persistence for `dataset_audit.json` and `preprocessing_report.json`.
19. Update `agrisathi/core/validator.py` to record validation warnings, out-of-distribution flags, and input provenance metadata.
20. Add unit tests for dataset audit, duplicate/outlier checks, and leakage-free splitting in `backend/tests/test_preprocessing_audit.py`.
21. Create `backend/scripts/audit_data.py` CLI script to run Stage 1 & Stage 2 audit.
22. Run `audit_data.py` to verify real dataset audit output.

## Phase 3: Stage 3 — Soil Assessment Module (ML + Indicator-Based) (Steps 23–32)
23. Define explicit soil fertility / nutrient-status target derivation (`Low`, `Moderate`, `Optimal`) grounded strictly in dataset NPK, pH, organic matter, and soil moisture.
24. Create `agrisathi/ml/modules/soil.py` implementing candidate ML models (Random Forest, Decision Tree, HistGradientBoosting, Logistic Regression, Dummy Baseline).
25. Implement Stratified 5-Fold CV + held-out test evaluation (Accuracy, Precision, Recall, F1, Confusion Matrix) for Soil Assessment.
26. Save best Soil Assessment model artifact (`soil_model.pkl`) and benchmark metrics (`soil_metrics.json`, `soil_benchmark.json`).
27. Update `agrisathi/advisory/soil.py` to integrate ML soil-status prediction with indicator-level NPK/pH breakdown and explicit dataset-scope caveats.
28. Ensure `SoilAssessmentContract` is returned with confidence, feature indicators, and limitations.
29. Write unit tests for ML Soil Assessment training, inference, and caveat reporting in `backend/tests/test_soil_ml.py`.
30. Verify existing `test_soil_assessment.py` passes alongside new ML soil tests.
31. Add Soil Assessment inference support to `agrisathi/ml/predictor.py`.
32. Verify end-to-end Soil Assessment module.

## Phase 4: Stage 4a — Crop Recommendation Module & Multi-Model Benchmark (Steps 33–42)
33. Create `agrisathi/ml/modules/crop.py` benchmarking Random Forest, Decision Tree, Extra Trees, HistGradientBoosting, KNN, Logistic Regression, and Dummy Baseline.
34. Implement Stratified 5-Fold CV and held-out test evaluation (Accuracy, Macro/Weighted Precision, Recall, F1, Per-Class Report, Confusion Matrix).
35. Record exact hyperparameters, training time, and random seed for every candidate crop model.
36. Select best crop model based on CV/test F1 and save `crop_model.pkl`, `crop_metrics.json`, and `crop_benchmark.json`.
37. Update `agrisathi/ml/train.py` to delegate to `agrisathi/ml/modules/crop.py` while preserving backward-compatible `train_and_evaluate()`.
38. Update `agrisathi/ml/predictor.py` to expose `CropRecommendationContract` with top-k candidates, probabilities, and data-driven caveat.
39. Add unit tests for multi-model crop benchmarking and contract compliance in `backend/tests/test_crop_benchmark.py`.
40. Run crop training & benchmark to populate `crop_metrics.json` and `crop_benchmark.json`.
41. Verify all existing `test_ml_pipeline.py` and `test_predictor.py` tests pass.
42. Finalize Crop Recommendation module alignment.

## Phase 5: Stage 4b — Smart Irrigation Module (ML + Static-Data Caveats) (Steps 43–52)
43. Define explicit Irrigation target (`irrigation_need` class: `Low`, `Moderate`, `High`) derived from dataset `irrigation_frequency` / `soil_moisture` / `water_usage_efficiency`, explicitly framed as static-dataset classification, NOT a real-time ET/Kc controller.
44. Create `agrisathi/ml/modules/irrigation.py` with candidate models (Random Forest, Decision Tree, HistGradientBoosting, KNN, Logistic Regression, Dummy Baseline).
45. Implement Stratified 5-Fold CV and held-out test evaluation (Accuracy, Precision, Recall, F1, Confusion Matrix) for Smart Irrigation.
46. Save `irrigation_model.pkl`, `irrigation_metrics.json`, and `irrigation_benchmark.json`.
47. Update `agrisathi/advisory/irrigation.py` to combine ML irrigation-need prediction with contextual water-source/rainfall guidance and explicit static-dataset limitations.
48. Ensure `IrrigationDecisionContract` explicitly distinguishes ML-predicted irrigation need from physical ET/Kc scheduling.
49. Integrate Irrigation ML predictor into `agrisathi/ml/predictor.py`.
50. Write unit tests for Smart Irrigation ML module and contract caveats in `backend/tests/test_irrigation_ml.py`.
51. Verify existing `test_irrigation_engine.py` passes.
52. Finalize Smart Irrigation module alignment.

## Phase 6: Stage 4c — Fertilizer Recommendation Module (ML + Agronomic Constraints) (Steps 53–62)
53. Define explicit Fertilizer target (`fertilizer_usage` regression in dataset units), clearly distinguishing model-predicted fertilizer usage/intensity from field-calibrated quantitative rates.
54. Create `agrisathi/ml/modules/fertilizer.py` with candidate regressors (Random Forest, Decision Tree, HistGradientBoosting, Ridge, Dummy Baseline).
55. Implement 5-Fold CV and held-out test evaluation (MAE, RMSE, $R^2$ in original units) for Fertilizer Recommendation.
56. Save `fertilizer_model.pkl`, `fertilizer_metrics.json`, and `fertilizer_benchmark.json`.
57. Update `agrisathi/advisory/fertilizer.py` to integrate ML fertilizer prediction with NPK nutrient-deficit calculation and explicit agronomic calibration caveats.
58. Ensure `FertilizerRecommendationContract` exposes both ML-predicted usage/intensity and nutrient-amendment guidance with caveats.
59. Integrate Fertilizer ML model into `agrisathi/ml/predictor.py`.
60. Write unit tests for Fertilizer ML module and caveats in `backend/tests/test_fertilizer_ml.py`.
61. Verify existing `test_fertilizer_engine.py` passes.
62. Finalize Fertilizer Recommendation module alignment.

## Phase 7: Stage 5 — Explainability Layer (SHAP + LIME + Stability & Fidelity) (Steps 63–76)
63. Create `agrisathi/xai/` package (`__init__.py`, `shap_explainer.py`, `lime_explainer.py`, `stability.py`, `plots.py`, `facade.py`).
64. Implement `agrisathi/xai/shap_explainer.py` supporting global and local SHAP contributions ($f(x) = \phi_0 + \sum_i \phi_i$) across all 4 ML modules.
65. Record SHAP background/reference sample size, explainer type, and base value $\phi_0$ in every SHAP output.
66. Implement `agrisathi/xai/lime_explainer.py` using `LimeTabularExplainer` for local explanations with locality-weighted fidelity ($R^2$).
67. Support LIME explanations for Crop, Soil, Irrigation, and Fertilizer modules using training-set statistics.
68. Implement `agrisathi/xai/stability.py` for XAI stability evaluation (repeated-run LIME consistency + nearby perturbation top-$k$ Jaccard & Spearman rank correlation).
69. Implement `agrisathi/xai/facade.py` returning `ExplainabilityContract` with SHAP, LIME, stability metrics, fidelity score, and Paper Section III.G caveats.
70. Implement `agrisathi/xai/plots.py` to generate publication-ready SHAP summary, SHAP local bar, and LIME local explanation PNGs.
71. Update `agrisathi/ml/explain.py` as a backward-compatible facade delegating to `agrisathi/xai/`.
72. Add unit tests for SHAP multi-module explanations in `backend/tests/test_xai_shap.py`.
73. Add unit tests for LIME explanations and local fidelity in `backend/tests/test_xai_lime.py`.
74. Add unit tests for XAI perturbation/repeated-run stability checks in `backend/tests/test_xai_stability.py`.
75. Verify existing `test_explain.py` and `test_whatif_xai.py` pass.
76. Finalize Explainability Layer.

## Phase 8: Stage 6 — Integrated Decision Support, Conflict Flagging & Paper Experiments Runner (Steps 77–92)
77. Create `agrisathi/advisory/conflicts.py` to detect and flag inter-module conflicts rather than silently reconciling them (Paper Section III.H).
78. Update `agrisathi/advisory/engine.py` to execute the full 6-stage pipeline with `ExplainabilityContract`, `ConflictFlag`s, and `DecisionSupportContract`.
79. Add explicit `workflow_stages` trace metadata to `run_full_pipeline` output matching Fig. 2 of the paper.
80. Update `agrisathi/reports/pdf_generator.py` to include Soil/Irrigation/Fertilizer ML predictions & caveats, LIME + SHAP summaries, and Conflict Flags.
81. Create `agrisathi/experiments/runner.py` to run the complete experimental suite across all 4 modules, XAI evaluations, and environment metadata capture.
82. Create `agrisathi/experiments/tables.py` to export paper-ready Results Tables in JSON, CSV, and Markdown formats.
83. Create `agrisathi/experiments/plots.py` to generate Fig. 3-style model comparison charts, confusion matrices, residual plots, and XAI plots.
84. Update `backend/scripts/train.py` and `backend/scripts/evaluate.py` to run the full 4-module training and paper-experiments pipeline.
85. Run `backend/scripts/evaluate.py` to generate real metrics, tables, and plots in `backend/model/experiments/`.
86. Write unit tests for conflict flagging and 6-stage workflow in `backend/tests/test_conflicts_and_workflow.py`.
87. Write unit tests for experiments runner, tables, and plots in `backend/tests/test_experiments_runner.py`.
88. Verify `test_full_integrated_system.py` and `test_pdf_report.py` pass.
89. Update `backend/agrisathi/web/routes/api.py` to expose `/api/v1/experiments` and enrich `/api/v1/predict` with LIME, conflict flags, multi-module ML summaries, and workflow stages.
90. Update `backend/agrisathi/web/routes/views.py` to keep legacy routes healthy.
91. Write API contract tests for new endpoints in `backend/tests/test_api_paper_endpoints.py`.
92. Run full backend `pytest` suite and verify 100% pass.

## Phase 9: Frontend Alignment (Next.js) — Six-Stage Workflow, LIME + SHAP, Conflicts & Benchmarks (Steps 93–108)
93. Update `frontend/src/types/schemas.ts` and `frontend/src/types/api.ts` with TypeScript interfaces for `LimeExplanation`, `XaiStability`, `ConflictFlag`, `WorkflowStage`, `ModulePredictionSummary`, and `ExperimentBenchmark`.
94. Update `frontend/src/lib/api.ts` to fetch `/api/v1/experiments` and handle enriched `/api/v1/predict` responses.
95. Create `frontend/src/components/xai/LimeExplanationChart.tsx` to visualize LIME local feature weights, fidelity ($R^2$), and stability.
96. Create `frontend/src/components/xai/ExplainabilityTabs.tsx` combining SHAP Waterfall, LIME Local Explanation, Stability/Fidelity metrics, and Paper XAI Caveats.
97. Create `frontend/src/components/ui/ConflictFlagsBanner.tsx` to prominently display inter-module conflict flags and data limitations.
98. Create `frontend/src/components/ui/WorkflowStepper.tsx` displaying the 6-stage proposed AI workflow status.
99. Update `frontend/src/components/ui/AdvisoryTabs.tsx` to show ML module predictions, confidence, and explicit dataset/agronomic caveats.
100. Update `frontend/src/app/result/page.tsx` to integrate `WorkflowStepper`, `ConflictFlagsBanner`, `ExplainabilityTabs`, and multi-module ML insights.
101. Create `frontend/src/app/benchmarks/page.tsx` to display real Model Performance Comparison tables, CV/test metrics across all 4 modules, XAI stability summary, and dataset audit stats.
102. Add navigation link to `/benchmarks` in `frontend/src/app/layout.tsx` or header.
103. Update `frontend/src/app/history/page.tsx` to display multi-module summary and conflict count if present.
104. Run `npm run lint` and `npx tsc --noEmit` in `frontend/` and fix any issues.
105. Run `npm run build` in `frontend/` and verify all pages compile and prerender cleanly.
106. Verify backend + frontend API integration end-to-end.
107. Clean up any unused frontend/backend files or dead imports.
108. Finalize frontend alignment.

## Phase 10: Documentation, Paper-to-Code Traceability & Final Verification (Steps 109–115)
109. Create `docs/PAPER_TRACEABILITY.md` mapping every section, figure, table, and equation of the paper to exact files, functions, datasets, and experimental results.
110. Update `README.md` with the 6-stage architecture, 4 ML modules, SHAP+LIME explainability, benchmark results, and setup/run instructions.
111. Update `Makefile` with `audit`, `benchmark`, `experiments`, and `verify-all` targets.
112. Run `make lint` (Python AST + ESLint + TypeScript check) and verify 0 errors.
113. Run full backend test suite (`uv run pytest -v backend/tests/`) and verify 100% pass.
114. Run full frontend production build (`cd frontend && npm run build`) and verify 0 errors.
115. Run end-to-end smoke check and perform final verification commit.

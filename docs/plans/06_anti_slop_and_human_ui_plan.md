# AgriSathi Anti-Slop Cleanup & Human-Grade UI Redesign Plan (66 Steps)

Every step is atomic, verifiable, and followed by a git commit on `main`.

---

## Phase 1: Backend Anti-Slop Cleanup (Steps 1–12)
1. Save this 66-step plan to `docs/plans/06_anti_slop_and_human_ui_plan.md`.
2. Strip decorative emojis from `backend/data/farm_scenarios.json`.
3. Strip decorative emojis from `backend/agrisathi/data/scenarios.py`.
4. Clean decorative `===` banners in `backend/scripts/train.py`, `evaluate.py`, `generate_demo_report.py`, and `backend/setup.sh`.
5. Refactor `backend/agrisathi/ml/pipeline.py` to delegate to `build_tabular_preprocessor` in `preprocessing.py` (removing duplicate `KNOWN_CATEGORIES` / `ColumnTransformer` definition).
6. Clean `backend/agrisathi/ml/modules/base.py` for clarity and conciseness.
7. Clean `backend/agrisathi/ml/explain.py` redundant boilerplate while preserving API compatibility.
8. Audit `backend/agrisathi/` for unused imports or dead code and remove them.
9. Clean `backend/agrisathi/web/routes/api.py` comments and docstrings.
10. Clean root `setup.sh` decorative banners.
11. Run `uv run pytest backend/tests/ -q` to verify 100% pass.
12. Commit Phase 1 verification checkpoint.

## Phase 2: Frontend Design System Reset — Zero Gradients, Zero Slop (Steps 13–22)
13. Overhaul `frontend/tailwind.config.js` with neutral stone/slate tokens, crisp font families, and flat borders.
14. Overhaul `frontend/src/app/globals.css` removing all `radial-gradient` ambient blobs for a clean flat `#F7F7F5` surface.
15. Refactor `frontend/src/app/layout.tsx` metadata and body classes.
16. Refactor `frontend/src/components/ui/Button.tsx` removing gradients (`bg-gradient-to-r`) and using solid crisp styles + `rounded-lg`.
17. Refactor `frontend/src/components/ui/Card.tsx` removing pastel square icon boxes and oversized padding/radius.
18. Refactor `frontend/src/components/ui/Badge.tsx` removing `animate-pulse` dots and using restrained `rounded-md` tags.
19. Refactor `frontend/src/components/ui/InputWithUnit.tsx` and `Select.tsx` to crisp `h-10 rounded-lg` workbench controls.
20. Refactor `frontend/src/components/ui/ProgressBar.tsx` removing gradient fills in favor of clean solid bars.
21. Refactor `frontend/src/components/ui/Navbar.tsx` removing gradient logo tile, pill badges, and pulsing status dots; use clean underline active tabs.
22. Refactor `frontend/src/components/ui/Footer.tsx` to a minimal, crisp architectural footer.

## Phase 3: Shared Components & Form Workbench Redesign `/` (Steps 23–34)
23. Refactor `frontend/src/components/ui/PageHeader.tsx` removing rounded-full eyebrow pills above headings.
24. Refactor `MetricTile.tsx`, `CaveatCallout.tsx`, `EmptyState.tsx`, `LoadingSkeleton.tsx`, and `ApiOfflineBanner.tsx` to flat hairline-bordered panels.
25. Refactor `ScenarioPresetsBar.tsx` removing `Sparkles` and bubbly pills; use clean segmented preset tabs.
26. Refactor `SoilParametersSection.tsx` removing parameter-count pill badge and pastel icon box.
27. Refactor `FarmContextSection.tsx` removing parameter-count pill badge and tightening Location + Weather Sync.
28. Refactor `EnvironmentalSection.tsx` removing parameter-count pill badge and unused imports.
29. Refactor `FarmManagementSection.tsx` removing parameter-count pill badge and unused imports.
30. Refactor `StudioLiveSummary.tsx` into a clean flat field-inspector sidebar.
31. Refactor `PredictActionBar.tsx` removing gradient background, `Sparkles`, and hype copy.
32. Rebuild `frontend/src/app/page.tsx` removing gradient hero card, stat mini-cards, and `Brain` icon pills; render a crisp Field Input Workbench.
33. Run `cd frontend && npm run lint && npx tsc --noEmit`.
34. Commit Phase 3 verification checkpoint.

## Phase 4: Advisory Result Dashboard Redesign `/result` (Steps 35–46)
35. Refactor `ResultHeroBanner.tsx` replacing the dark gradient hero with a crisp white editorial summary header and left forest accent.
36. Refactor `WorkflowStepper.tsx` into a compact stepped pipeline rail.
37. Refactor `ConflictFlagsBanner.tsx` to clean left-accented alert callouts.
38. Refactor `TopCropsComparisonTable.tsx` to a crisp data table with `tabular-nums`.
39. Refactor `SoilAssessmentPanel.tsx` and `IrrigationAdvisoryPanel.tsx` removing pastel icon boxes.
40. Refactor `FertilizerAdvisoryPanel.tsx` and `RiskDiagnosticsPanel.tsx` with clean tabular grids.
41. Refactor `AdvisoryModuleTabs.tsx` to clean underline tabs (`border-b`).
42. Refactor `ShapWaterfallChart.tsx` removing `Brain` icon and pill badge.
43. Refactor `LimeExplanationChart.tsx` and `ExplainabilityTabs.tsx` with plain scientific labels.
44. Refactor `WhatIfSimulator.tsx` removing `Counterfactual XAI` pill badge and indigo border noise.
45. Verify `/result` `npm run lint && npx tsc --noEmit`.
46. Commit Phase 4 verification checkpoint.

## Phase 5: History, Benchmarks, Crops & Methodology Polish (Steps 47–58)
47. Refactor `HistoryStatsRow.tsx` and `HistoryDetailModal.tsx` to clean flat surfaces and `tabular-nums`.
48. Refactor `frontend/src/app/history/page.tsx` filter bar from `rounded-full` pills to clean rectangular tabs.
49. Refactor `DatasetAuditPanel.tsx` and `XaiEvaluationPanel.tsx` to crisp editorial metric grids.
50. Refactor `BenchmarkChart.tsx` with clean muted axis/grid styling.
51. Refactor `frontend/src/app/benchmarks/page.tsx` filter bar to clean underline/segment tabs.
52. Refactor `CropEnvelopeCard.tsx` removing pastel icon boxes.
53. Refactor `frontend/src/app/crops/page.tsx` water-demand filter to clean segmented control.
54. Refactor `ArchitectureDiagram.tsx` removing rainbow pastel cards in favor of a clean neutral + forest-accent diagram.
55. Refactor `MathFormulationsCard.tsx` and `frontend/src/app/methodology/page.tsx` to crisp scientific typography.
56. Audit and remove any remaining `Sparkles`, `Brain`, or AI-marketing buzzwords across `frontend/src/`.
57. Run `cd frontend && npm run lint && npx tsc --noEmit`.
58. Commit Phase 5 verification checkpoint.

## Phase 6: Full-Stack Verification & Final Cleanup (Steps 59–66)
59. Audit every `<Link>` and `router.push` across `frontend/src/`.
60. Run `cd frontend && npm run build` and verify all 9 routes build cleanly.
61. Run `make lint` (Python AST + ESLint + TypeScript).
62. Run `uv run pytest backend/tests/ -q` and confirm 100% pass.
63. Verify `docs/PAPER_TRACEABILITY.md` alignment.
64. Run live full-stack smoke test across all 6 frontend pages and backend API endpoints.
65. Verify `git status` is clean.
66. Final verification commit.

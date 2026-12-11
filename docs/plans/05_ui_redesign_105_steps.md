# AgriSathi Complete UI Redesign & Rebuild Plan (105 Steps)

This plan completely redesigns and rebuilds the **AgriSathi Next.js 14** frontend so that every page, component, link, and data flow is cohesive, responsive, and backed by live backend APIs. Every step is followed by a git commit on `main`.

---

## Phase 1: Design System, Typography, Palette & Navigation Shell (Steps 1–15)
1. Save this 105-step UI redesign plan to `docs/plans/05_ui_redesign_105_steps.md`.
2. Configure Google Fonts (`Plus Jakarta Sans` + `JetBrains Mono`) in `frontend/src/app/layout.tsx` and `globals.css`.
3. Redesign `frontend/tailwind.config.js` with a cohesive precision-agronomy palette and shadows.
4. Overhaul `frontend/src/app/globals.css` with clean surfaces, scrollbars, focus rings, and animations.
5. Refactor `frontend/src/components/ui/Button.tsx` with refined variants, sizes, and loading spinner.
6. Refactor `frontend/src/components/ui/Card.tsx` with clean elevation, border, `CardHeader`, and `CardFooter`.
7. Refactor `frontend/src/components/ui/Badge.tsx` with semantic agronomic variants.
8. Refactor `frontend/src/components/ui/InputWithUnit.tsx` with crisp unit pills and validation states.
9. Refactor `frontend/src/components/ui/Select.tsx` with accessible focus styling.
10. Refactor `frontend/src/components/ui/ProgressBar.tsx` with animated fills.
11. Create `frontend/src/components/ui/EmptyState.tsx` and `LoadingSkeleton.tsx`.
12. Redesign `frontend/src/components/ui/Navbar.tsx` with active route highlighting, all 6 working routes, live API status, and mobile drawer.
13. Redesign `frontend/src/components/ui/Footer.tsx` with working quick links to all 6 routes.
14. Update `frontend/src/app/layout.tsx` with clean container and metadata.
15. Verify Phase 1 lint and typecheck pass.

## Phase 2: Type Contracts & API Client Completeness (Steps 16–25)
16. Extend `frontend/src/types/api.ts` for `CropProfile`, `CropsListResponse`, `DatasetAuditResponse`, and all 4 ML module sub-objects.
17. Update `frontend/src/lib/api.ts` with `fetchCrops()`, `fetchCropDetail()`, and resilient error handling.
18. Create `frontend/src/lib/constants.ts` with canonical field metadata and default baseline presets.
19. Create `frontend/src/lib/storage.ts` for safe `sessionStorage` read/write and history/crop restore.
20. Update `frontend/src/types/schemas.ts` with clean helper types.
21. Add `frontend/src/components/ui/ApiOfflineBanner.tsx` for backend-offline feedback and retry.
22. Add `frontend/src/components/ui/PageHeader.tsx` for consistent page headers.
23. Add `frontend/src/components/ui/MetricTile.tsx` for KPI stat cards.
24. Add `frontend/src/components/ui/CaveatCallout.tsx` for methodological caveat banners.
25. Verify Phase 2 typecheck passes.

## Phase 3: Home Page — Precision Agriculture Decision Studio `/` (Steps 26–42)
26. Redesign `ScenarioPresetsBar.tsx` as interactive preset cards.
27. Redesign `SoilParametersSection.tsx` with grouped NPK, pH/EC, OM/Moisture + live NPK mini-bar.
28. Redesign `FarmContextSection.tsx` with Location, Season, Area + Open-Meteo Weather Sync.
29. Redesign `EnvironmentalSection.tsx` with balanced climate & hazard grid.
30. Redesign `FarmManagementSection.tsx` with soil type, growth stage, water source, and management inputs.
31. Create `frontend/src/components/form/StudioLiveSummary.tsx` sticky sidebar showing live NPK/pH/moisture telemetry.
32. Redesign `PredictActionBar.tsx` with primary "Run 6-Stage AI Analysis" CTA and baseline/reset actions.
33. Rebuild `frontend/src/app/page.tsx` with hero header, section navigation, `StudioLiveSummary`, and `?demo=` + `?restore=` support.
34. Add client-side validation summary banner in `page.tsx`.
35. Ensure live weather sync updates Environmental fields with visual highlight.
36. Persist sanitized inputs and prediction response to `sessionStorage` via `storage.ts`.
37. Test `/` lint & typecheck.
38. Polish mobile responsiveness of `/` form grid and sticky bar.
39. Add quick explore links on `/` to `/benchmarks`, `/crops`, and `/methodology`.
40. Verify preset scenarios load cleanly.
41. Verify `npx tsc --noEmit` passes.
42. Commit Phase 3 verification checkpoint.

## Phase 4: Result Page — 6-Stage Integrated Advisory Dashboard `/result` (Steps 43–64)
43. Create `frontend/src/components/result/ResultHeroBanner.tsx`.
44. Redesign `WorkflowStepper.tsx` as an interactive 6-stage pipeline bar.
45. Redesign `ConflictFlagsBanner.tsx` with severity-coded cards and resolution notes.
46. Create `frontend/src/components/result/TopCropsComparisonTable.tsx`.
47. Create `frontend/src/components/result/SoilAssessmentPanel.tsx`.
48. Create `frontend/src/components/result/IrrigationAdvisoryPanel.tsx`.
49. Create `frontend/src/components/result/FertilizerAdvisoryPanel.tsx`.
50. Create `frontend/src/components/result/RiskDiagnosticsPanel.tsx`.
51. Create `frontend/src/components/result/AdvisoryModuleTabs.tsx`.
52. Redesign `ShapWaterfallChart.tsx`.
53. Redesign `LimeExplanationChart.tsx`.
54. Redesign `ExplainabilityTabs.tsx`.
55. Redesign `WhatIfSimulator.tsx`.
56. Rebuild `frontend/src/app/result/page.tsx`.
57. Ensure PDF download uses stored inputs cleanly.
58. Ensure "New Advisory" and "View History" links work seamlessly.
59. Verify `/result` handles missing optional fields gracefully.
60. Polish `/result` responsive layout.
61. Run `npm run lint` and `npx tsc --noEmit`.
62. Verify `/result` prerenders cleanly in `next build`.
63. Verify `/api/v1/predict` payload maps 100% to `/result`.
64. Commit Phase 4 verification checkpoint.

## Phase 5: History Page — Assessment Log & Inspection `/history` (Steps 65–74)
65. Create `frontend/src/components/history/HistoryStatsRow.tsx`.
66. Create `frontend/src/components/history/HistoryDetailModal.tsx`.
67. Rebuild `frontend/src/app/history/page.tsx`.
68. Wire "Open in Result Dashboard" to `storage.ts` + `/result`.
69. Wire "Restore in Studio" to `storage.ts` + `/?restore=1`.
70. Wire direct PDF download from history modal.
71. Wire `ApiOfflineBanner` with retry button.
72. Run `npm run lint` and `npx tsc --noEmit`.
73. Verify `/history` builds cleanly.
74. Commit Phase 5 verification checkpoint.

## Phase 6: Benchmarks & Dataset Audit Page `/benchmarks` (Steps 75–84)
75. Create `frontend/src/components/benchmarks/BenchmarkChart.tsx` using `recharts`.
76. Create `frontend/src/components/benchmarks/DatasetAuditPanel.tsx`.
77. Create `frontend/src/components/benchmarks/XaiEvaluationPanel.tsx`.
78. Rebuild `frontend/src/app/benchmarks/page.tsx`.
79. Add module filter tabs on `/benchmarks`.
80. Highlight baseline vs selected best model clearly.
81. Add transparent Paper Section VI notes on static dataset limitations.
82. Run `npm run lint` and `npx tsc --noEmit`.
83. Verify `/benchmarks` builds cleanly.
84. Commit Phase 6 verification checkpoint.

## Phase 7: New Pages — Crop Knowledge Base `/crops` & Methodology `/methodology` (Steps 85–96)
85. Create `frontend/src/components/crops/CropEnvelopeCard.tsx`.
86. Create `frontend/src/app/crops/page.tsx` powered by `GET /api/v1/crops`.
87. Add "Test with this Crop's Profile" button pre-filling Studio `/`.
88. Create `frontend/src/components/methodology/ArchitectureDiagram.tsx`.
89. Create `frontend/src/components/methodology/MathFormulationsCard.tsx`.
90. Create `frontend/src/app/methodology/page.tsx`.
91. Ensure `/crops` and `/methodology` are linked in `Navbar.tsx` and `Footer.tsx`.
92. Run `npm run lint` and `npx tsc --noEmit`.
93. Verify `/crops` and `/methodology` prerender cleanly.
94. Verify no dead links or missing routes anywhere.
95. Support `?restore=1` in `page.tsx` for history/crop pre-fill.
96. Commit Phase 7 verification checkpoint.

## Phase 8: Final Polish, Link Audit & Full-Stack Verification (Steps 97–105)
97. Audit every `<Link href="...">` and `router.push(...)` across `frontend/src/`.
98. Audit all API calls in `frontend/src/lib/api.ts` against backend routes.
99. Remove any unused files or dead imports in `frontend/src/`.
100. Run `cd frontend && npm run lint`.
101. Run `cd frontend && npx tsc --noEmit`.
102. Run `cd frontend && npm run build`.
103. Run `uv run pytest backend/tests/ -q`.
104. Run live full-stack smoke check across all 6 frontend pages and backend APIs.
105. Final verification commit on `main`.

# AgriSathi Full Redesign — 160-Step Implementation Plan

Complete rebuild of the codebase: leaner backend (API-only, shims removed), a new frontend design system ("Field Notebook"), and rebuilt pages. Each step is one commit on `main`.


## Phase 1 — Repo hygiene & plan

1. Save this plan to `docs/plans/08_full_redesign_160_steps.md`.
2. Remove superseded plan docs 05, 06, 07 (folded into this plan).
3. Add `.editorconfig` and tidy `.gitignore` (pycache, tsbuildinfo, .next, .venv).
4. Untrack any committed build artefacts (`__pycache__`, `tsconfig.tsbuildinfo`).
5. Delete legacy root shims: `app.py`, `explain.py`, `recommendation.py`, `train_model.py`.
6. Delete legacy `backend/app.py`, `backend/explain.py`, `backend/recommendation.py`, `backend/train_model.py` and `test_legacy_wrappers.py`.
7. Delete duplicated root `pyproject.toml`, `requirements.txt`, `setup.sh`, `uv.lock` in favour of `backend/` as the single Python package root (keep a thin root `Makefile`).
8. Repoint Makefile, scripts and conftest imports after the shim removal; run backend tests.

## Phase 2 — Backend API hardening

9. Remove Jinja views blueprint (`routes/views.py`) — the Next.js app is the only UI.
10. Delete `backend/templates/` and `backend/static/` and `test_web_routes.py`.
11. Simplify `web/app.py` factory: API-only, JSON 404/405/500 handlers.
12. Add request-id middleware and `X-Request-ID` response header.
13. Standardise error envelope `{status, error, message, details, request_id}`.
14. Add `GET /api/v1/meta` (version, modules, crop count, model status, endpoints).
15. Add `GET /api/v1/history/stats` aggregate endpoint.
16. Add `DELETE /api/v1/history/<id>` and `DELETE /api/v1/history`.
17. Add tests for request-id, meta, history stats and deletes.
18. Tighten CORS configuration via env (`CORS_ORIGINS`) and test it.
19. Update `backend/.env.example` and `config.py` docs.
20. Run full backend suite; fix regressions.

## Phase 3 — Design language & tokens

21. Define design direction doc `docs/DESIGN.md` (Field Notebook: paper, soil, leaf, saffron).
22. Replace fonts with Fraunces (display), Hanken Grotesk (UI), JetBrains Mono (data).
23. Rewrite `tailwind.config.js` with semantic tokens (surface, ink, leaf, saffron, clay, sky) mapped to CSS variables.
24. Rewrite `globals.css`: light + dark variables, paper grain, focus ring, selection, scrollbar, reduced-motion.
25. Add `ThemeProvider` + no-flash theme script in layout.
26. Add `ThemeToggle` (system / light / dark).
27. Add `lib/cn.ts` and consolidate `lib/utils.ts`.
28. Add `lib/format.ts` (numbers, percent, units, dates, relative time).
29. Add motion utilities (`animate-rise`, `animate-fade`, stagger helpers).
30. Add `public/` favicon SVG, `manifest.webmanifest`, and OG image metadata.

## Phase 4 — UI primitives (delete old `components/ui`)

31. Remove old `components/ui/*` and old feature components (clean slate).
32. New `Button` (variants, sizes, loading, icon-only).
33. New `Card` family (Card, CardHeader, CardTitle, CardBody, CardFooter).
34. New `Badge` and `StatusDot`.
35. New `Field` wrapper (label, hint, error) and `NumberField` with unit suffix and stepper.
36. New `Slider` range input with live value and zones.
37. New `SelectField` and `SegmentedControl`.
38. New `Tabs` (keyboard accessible, ARIA).
39. New `Dialog` / `Drawer` based on native `<dialog>`.
40. New `Tooltip` and `InfoHint`.
41. New `Toast` provider and `useToast`.
42. New `Skeleton`, `Spinner`, and `EmptyState`.
43. New `ProgressBar`, `Meter`, and `RadialGauge` (SVG).
44. New `Stat` tile and `Sparkline`.
45. New `DataTable` with sort, sticky header, and responsive stacking.
46. New `Callout` (info, caveat, warning, critical).
47. New `RangeBar` (value inside min/max envelope).
48. New `SectionHeading`, `Eyebrow`, and `Container`.
49. New `Reveal` (IntersectionObserver fade-up).
50. New `Kbd` and `CopyButton`.
51. New `Breadcrumbs` and `PageHeader`.
52. New `Accordion`.
53. Add `ui/index.ts` barrel exports.

## Phase 5 — App shell & infrastructure

54. New `useDebounce`, `useLocalStorage`, `useMediaQuery`, `useHotkey` hooks.
55. New `useAsync` data hook with abort, retry and cache.
56. Rewrite `lib/api.ts` with timeout, `AbortSignal`, typed `ApiError`, and `meta`/`stats`/`delete` endpoints.
57. Rewrite `lib/storage.ts` with versioned keys and safe parsing.
58. Rewrite `lib/constants.ts` (field metadata, presets, nav, copy).
59. Extend `types/api.ts` with meta, history stats and error types.
60. New `ApiStatusProvider` (health polling, offline banner).
61. New `Navbar` with active state, API status pill, and theme toggle.
62. New mobile navigation drawer.
63. New `Footer`.
64. New command palette (`Cmd/Ctrl+K`) for navigation and presets.
65. New root `layout.tsx` with skip link, providers, metadata, and viewport.
66. Add `loading.tsx`, `error.tsx`, `not-found.tsx`, and `global-error.tsx`.
67. Add `app/robots.ts` and `app/sitemap.ts`.
68. Add `app/icon.svg` and apple icon.
69. Typecheck + lint shell.

## Phase 6 — Landing page `/`

70. Hero with headline, subcopy, dual CTA, and animated field-contour SVG.
71. Live stat strip (crops, modules, accuracy) from `/meta` and `/experiments`.
72. Six-stage workflow section with animated connector.
73. Four-module grid (Soil, Crop, Irrigation, Fertilizer) with icons and metrics.
74. Explainability showcase (SHAP waterfall teaser).
75. Live scenarios section using `/scenarios` with one-click launch to studio.
76. Benchmarks snapshot with mini bar chart.
77. Honest-limitations strip (what the system does not claim).
78. Final CTA band and landing polish.
79. Wire `app/page.tsx` and typecheck.

## Phase 7 — Studio `/studio` (input workflow)

80. Create `lib/farm-form.ts` (defaults, validation, derived values, OM↔OC sync).
81. Create `useFarmForm` reducer hook with dirty tracking and persistence.
82. Studio page frame with stepper and sticky summary rail.
83. Scenario presets selector (API scenarios + baseline).
84. Soil step: NPK with slider zones and live balance bar.
85. Soil step: pH scale visual, EC, moisture, texture segmented control.
86. Context step: location, season, area with unit toggle.
87. Context step: weather sync with Open-Meteo and source badge.
88. Climate step: temperature, humidity, rainfall, sunlight, wind, CO₂, frost.
89. Management step: stage, water source, irrigation, density, pest, fertilizer, urban, WUE.
90. Live summary rail: completeness, out-of-range warnings, derived indices.
91. Validation display and submit guard with focus-first-error.
92. Submit flow: loading overlay, error toast, redirect to `/result`.
93. Redirect `/workbench` → `/studio`; remove old workbench page.
94. Restore-from-history inputs into studio.
95. Typecheck + lint studio.

## Phase 8 — Result `/result`

96. Result page frame: load, empty state, and rehydrate from storage.
97. Verdict hero (crop, confidence gauge, runner-ups, model name).
98. Action bar: PDF export, re-run in studio, copy summary, share link.
99. Conflict flags banner with severity ordering.
100. Workflow stages timeline.
101. Tab: Overview with module summary cards.
102. Tab: Crop comparison table with fit badges.
103. Tab: Soil assessment (score gauge, nutrient range bars, actions).
104. Tab: Irrigation (priority, timing, water volume, actions).
105. Tab: Fertilizer (deficits, commercial and organic plans, schedule).
106. Tab: Risk matrix with heat grid.
107. Tab: Explainability (SHAP waterfall chart).
108. Explainability: LIME contribution chart and fidelity badge.
109. Explainability: agreement panel between SHAP and LIME.
110. Tab: What-if simulator with sliders and probability shifts.
111. Limitations and caveats footer.
112. Print stylesheet for result page.
113. Typecheck + lint result.

## Phase 9 — Crops `/crops` and `/crops/[name]`

114. Crops index: search, category and season filters, sort.
115. Crop card with envelope range bars and water-demand badge.
116. Grid / table view toggle.
117. Crop detail page with full agronomic envelope.
118. Crop detail: NPK target chart and seasonal calendar strip.
119. Crop detail: 'Use in studio' prefill action.
120. Typecheck + lint crops.

## Phase 10 — Benchmarks `/benchmarks`

121. Benchmarks frame with module switcher.
122. Model leaderboard chart (accuracy / F1) per module.
123. Benchmark table with best-model highlight.
124. Dataset audit panel (missingness, duplicates, outliers).
125. Target distribution chart.
126. XAI evaluation panel (stability, fidelity).
127. Preprocessing pipeline diagram.
128. Typecheck + lint benchmarks.

## Phase 11 — Methodology `/methodology`

129. Architecture diagram (six stages) redesigned as SVG.
130. Mathematical formulations with KaTeX-free typographic rendering.
131. Data contracts table.
132. Limitations and ethics section.
133. Reproducibility section (commands to retrain and audit).
134. Typecheck + lint methodology.

## Phase 12 — History `/history`

135. History stats row from `/history/stats`.
136. Filter bar (crop, season, fertility) with URL state.
137. Responsive history table with sort and pagination.
138. Record detail drawer with advisory summary.
139. Re-run, export and delete actions with confirmation.
140. Trend sparkline of confidence and soil score.
141. Typecheck + lint history.

## Phase 13 — Report card `/report-card`

142. Redesign college report-card page layout with live snapshot.
143. Student/project details form with persisted values.
144. PDF preview and download actions.
145. Print-optimised stylesheet.

## Phase 14 — Quality, tests & accessibility

146. Add Vitest, jsdom, and Testing Library to the frontend.
147. Unit tests: `format.ts`.
148. Unit tests: `farm-form.ts` validation and derivations.
149. Unit tests: `api.ts` error handling with mocked fetch.
150. Unit tests: `storage.ts`.
151. Component tests: Button, Tabs, NumberField.
152. Component tests: DataTable sorting.
153. Accessibility pass: landmarks, headings, labels, contrast.
154. Keyboard pass: focus order, tab/arrow handling, dialog focus trap.
155. Reduced-motion and forced-colors support.
156. Responsive pass at 360, 768, 1280, 1920 widths.
157. Performance pass: dynamic-import charts, font subsetting, image-free hero.
158. ESLint config tightened; fix all warnings.
159. Add `typecheck` and `test` npm scripts.

## Phase 15 — Docs, CI & final verification

160. Add GitHub Actions CI (backend pytest, frontend typecheck/lint/test/build).
161. Rewrite root `README.md` for the new structure and design.
162. Update `docs/PAPER_TRACEABILITY.md` paths after cleanup.
163. Add `docs/ARCHITECTURE.md` and `docs/API.md`.
164. Update Makefile targets (`dev`, `test`, `verify-all`).
165. Full verification: backend tests, frontend build, live smoke run.
166. Final cleanup and summary commit.

---

## Completion notes

All phases were executed and committed to `main`. Deviations from the plan as written:

- **Charts**: implemented in CSS/SVG instead of a chart library; `recharts` was removed from dependencies.
- **Phase 13**: the report card keeps its print stylesheet through the shared `no-print` utilities rather than a bespoke sheet.
- **Phase 14**: accessibility was verified with a scripted DOM audit (labels, names, duplicate ids, heading order) and a manual contrast calculation; an external axe-core injection was not used.
- Backend added `request_id` middleware, error envelope, `/meta`, `/history/stats` and history deletes with tests (182 passing). Frontend has 40 Vitest tests; lint, typecheck and production build are clean.

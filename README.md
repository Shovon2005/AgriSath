# AgriSathi

**Explainable decision support for soil assessment, crop recommendation, irrigation and fertilizer planning.**

Enter soil chemistry and local climate once. AgriSathi ranks crops, plans water and nutrients, flags where its own modules disagree, and shows — with SHAP and LIME — why it said what it said. It also tells you, on every page, where it should not be trusted.

| | |
|---|---|
| **Backend** | Python 3.10, Flask, scikit-learn, SHAP, LIME, ReportLab, SQLite |
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind, no chart library |
| **Design** | "Field Notebook" — see [docs/DESIGN.md](docs/DESIGN.md) |
| **Tests** | pytest (backend) · Vitest + Testing Library (frontend) |

## Quick start

```bash
make setup          # venv + Python deps + npm install
make dev            # API on :5001 and UI on :3000
```

Open <http://localhost:3000>. Run `make help` for every target.

## What is in the box

- **Studio** — farm inputs in four guided sections, saved scenarios, live weather sync, validation, draft autosave.
- **Result** — verdict with model confidence, soil score, irrigation plan, fertilizer doses, hazards, SHAP waterfall, LIME surrogate, SHAP↔LIME agreement, what-if simulator, PDF export.
- **Crops** — agronomic profiles with search, filters and a detail page.
- **Benchmarks** — seven-model CV leaderboards, confusion matrices, dataset audit, explanation stability.
- **Methodology** — architecture, formulae, limitations, reproduction commands.
- **History** — saved assessments with stats, filters, re-run, export and delete.
- Light/dark theme, command palette (`⌘K`), keyboard-complete, reduced-motion aware.

## Benchmark results

The table reflects the last run of `make experiments`; the artefacts are in `backend/model/experiments`.

| Module | Selected model | Held-out score | Baseline | Reading |
|--------|----------------|----------------|----------|---------|
| Crop (22 classes) | RandomForest | 100% acc. (CV 99.3%) | 4.5% | Dataset is balanced and near-separable; says little about field accuracy |
| Soil (3 classes) | DecisionTree | 98.6% acc. | 53.9% | Label is rule-derived from the same indicators |
| Irrigation (3 classes) | DecisionTree | 36.4% acc. | 34.5% | **Near chance.** The plan uses rule-based ET₀·Kc; the ML class is secondary |
| Fertilizer (regression) | Ridge | R² ≈ −0.01 | R² ≈ −0.01 | **No signal.** Doses come from nutrient-deficit arithmetic |

Evapotranspiration uses a compact temperature/humidity/wind approximation, not full FAO-56 Penman–Monteith. Full list: <http://localhost:3000/methodology#limitations>.

## Repository layout

```
backend/
  agrisathi/        core · contracts · ml · advisory · xai · experiments · reports · data · web
  data/             training dataset, crop profiles, agronomic rules (scenarios and history.db are created at runtime)
  model/            trained pipelines, metrics, experiment artefacts
  scripts/          train · evaluate · audit_data · run_server · report generators
  tests/            pytest suite and test fixtures (sample farms live here)
frontend/
  src/app/          routes
  src/components/   ui · layout · landing · studio · result · crops · benchmarks · methodology · history · report-card
  src/lib/ hooks/ types/
docs/               DESIGN · ARCHITECTURE · API · PAPER_TRACEABILITY
```

## Common commands

```bash
make test           # backend tests
make frontend-test  # frontend tests
make train          # retrain all four models
make experiments    # regenerate benchmarks and XAI checks
make verify-all     # lint + typecheck + all tests + production build (what CI runs)
```

## Docs
[Architecture](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Design language](docs/DESIGN.md) · [Paper traceability](docs/PAPER_TRACEABILITY.md)

AgriSathi is a research prototype. Treat its output as decision support, not as a replacement for a laboratory soil test or a local agronomist.

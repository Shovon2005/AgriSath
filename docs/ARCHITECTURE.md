# Architecture

AgriSathi is two processes that talk over JSON:

```
Browser ──► Next.js 14 (App Router, :3000) ──/api/* rewrite──► Flask API (:5001)
                                                                  │
                    ┌─────────────────────────────────────────────┤
                    ▼                     ▼                       ▼
              agrisathi.ml          agrisathi.advisory       agrisathi.xai
        (4 sklearn pipelines)   (rule engines + profiles)   (SHAP + LIME + stability)
                    └─────────────┬───────────────────────────────┘
                                  ▼
                    agrisathi.data (SQLite history, JSON profiles, rules and user scenarios)
```

## Backend (`backend/agrisathi`)

| Package | Responsibility |
|---------|----------------|
| `core` | Input schemas, validation/sanitising, exception types |
| `contracts` | Typed data contracts passed between pipeline stages |
| `ml` | Dataset loading, leakage-free preprocessing, training, prediction, what-if |
| `advisory` | Soil, irrigation, fertilizer and hazard engines; crop profiles; conflict detection |
| `xai` | SHAP and LIME explainers, fidelity and stability metrics |
| `experiments` | Benchmark runner, tables and plots |
| `reports` | PDF advisory report and college report card |
| `data` | SQLite prediction history, scenario store, dataset audit |
| `web` | Flask factory, request-ID and error-envelope middleware, `/api/v1` blueprint |

`web.app.create_app()` is API-only. Every error body is normalised to
`{status:"error", error, message, details, request_id}` and every response carries `X-Request-ID`.

## Frontend (`frontend/src`)

| Path | Responsibility |
|------|----------------|
| `app/` | Routes: `/`, `/studio`, `/result`, `/crops`, `/crops/[name]`, `/benchmarks`, `/methodology`, `/history`, `/report-card` |
| `components/ui` | Design-system primitives (see `docs/DESIGN.md`) |
| `components/layout` | Providers (theme, API status, toasts), navbar, footer, command palette |
| `components/<page>` | Feature components, one folder per page |
| `lib/api.ts` | Typed client: abortable, timeouts, `ApiError` with request id |
| `lib/farm-form.ts` | Validation, derived agronomic indices, payload cleaning |
| `lib/storage.ts` | Versioned session/local storage (result, draft, hand-offs) |
| `hooks/` | `useAsync`, `useFarmForm`, `useDebounce`, `useHotkey`, … |

### Data flow for an assessment
1. **Studio** holds form state in `useFarmForm` (draft persisted to `localStorage`).
2. Submit → `api.predict()` → result saved to `sessionStorage` → navigate to **Result**.
3. **Result** renders `PredictResponse`; the what-if tab calls `/what-if` with the stored inputs.
4. The API also writes the assessment to SQLite; **History** reads it back and can re-run, export or delete.

## Conventions
- Pages that need live data are client components wrapped by thin server `page.tsx` files that own metadata.
- No chart library: charts are CSS/SVG so they theme, print and scale without extra JS.
- All colours come from CSS variables; never hard-code hex in components.

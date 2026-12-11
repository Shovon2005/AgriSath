# AgriSathi Landing Page & Workbench Split Plan (24 Steps)

Every step is atomic, verifiable, and followed by a git commit on `main`.

## Phase 1: Plan & Workbench Route Split (Steps 1–9)
1. Save this 24-step plan to `docs/plans/07_landing_page_24_steps.md`.
2. Create `frontend/src/app/workbench/page.tsx` moving the Field Input Workbench from `/` to `/workbench`.
3. Update `Navbar.tsx` so `/` is `Overview` and `/workbench` is `Workbench` alongside all other routes.
4. Update `Footer.tsx` links to include `Overview` (`/`) and `Workbench` (`/workbench`).
5. Update `frontend/src/app/history/page.tsx` links (`/?restore=1` → `/workbench?restore=1`, New Assessment → `/workbench`).
6. Update `frontend/src/app/crops/page.tsx` (`/?restore=1` → `/workbench?restore=1`).
7. Update `frontend/src/app/result/page.tsx` (`EmptyState` actionHref → `/workbench`).
8. Update `frontend/src/components/result/ResultHeroBanner.tsx` ("New Analysis" → `/workbench`).
9. Update `frontend/src/app/methodology/page.tsx` CTA → `/workbench`.

## Phase 2: Landing Page Sections & Composition (Steps 10–16)
10. Create `frontend/src/components/landing/LandingHero.tsx` (crisp two-column editorial hero + live system spec table).
11. Create `frontend/src/components/landing/ModulesGrid.tsx` (4-module capability & scope breakdown).
12. Create `frontend/src/components/landing/WorkflowPreview.tsx` (6-stage pipeline overview linking to `/methodology`).
13. Create `frontend/src/components/landing/LiveScenariosSection.tsx` (live scenarios from `/api/v1/scenarios` linking to `/workbench?demo=<key>`).
14. Create `frontend/src/components/landing/BenchmarksSnapshot.tsx` (live metrics from `/api/v1/experiments` linking to `/benchmarks`).
15. Create `frontend/src/components/landing/LandingCtaBand.tsx` (clean bottom CTA linking to `/workbench`, `/crops`, `/history`).
16. Rebuild `frontend/src/app/page.tsx` as the Landing Page (plus `?demo=` / `?restore=` redirect to `/workbench`).

## Phase 3: Audit, Build & Live Verification (Steps 17–24)
17. Clean any unused imports across `page.tsx`, `workbench/page.tsx`, and `landing/*`.
18. Verify zero AI-slop patterns across all new landing components.
19. Audit every `<Link>` and `router.push` across `frontend/src/`.
20. Run `cd frontend && npm run lint` and verify 0 errors.
21. Run `cd frontend && npx tsc --noEmit` and verify 0 errors.
22. Run `cd frontend && npm run build` and verify all routes build cleanly.
23. Run live full-stack smoke check on Flask + Next.js across all 7 UI routes and backend APIs.
24. Verify clean `git status` and complete final check.

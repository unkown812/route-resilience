# Codebase Audit — Route Resilience

**Date:** 3 December 2026  
**Scope:** Entire repository (source, configuration, API routes, documentation, assets)  
**State:** Working tree with redesign + audit fixes applied; not yet committed  
**Verdict:** Healthy as a frontend demo. Not production-ready as a GIS platform, because the
processing layer does not exist.

---

## 1. Project Overview

Route Resilience is a Next.js 15 App Router dashboard that presents a road-network resilience
workflow across five screens:

| Route         | Purpose                                                              |
| ------------- | -------------------------------------------------------------------- |
| `/`           | Upload, KPI strip, recent analyses, activity, pipeline links         |
| `/extraction` | Before/after segmentation slider, inference details, metric table    |
| `/graph`      | DSU/MST healing controls, network metrics, critical-node table       |
| `/simulation` | Hazard selection, intensity, Leaflet map, results, charts            |
| `/reports`    | Scenario comparison, report history, print brief, mock export status |

**Stack:** Next.js 15.5.29, React 19.1, TypeScript 5, Tailwind CSS 4 (CSS-first), Zustand 5, Zod 4,
Leaflet 1.9 + React-Leaflet 5, Recharts 3, Lucide icons.

**Data flow:** client components → Zustand store → `fetch` to mock route handlers → static payloads.
The demo road network is defined once in `src/lib/network.ts` and shared by `/api/graph` and the map.

**What is real:** UI, routing, state transitions, client/server validation, upload guards, security
headers, tests for pure logic.  
**What is mock:** segmentation, graph healing, pathfinding, recommendations, report export, all
network metrics beyond the 12-node fixture.

---

## 2. Audit Scope and Method

Reviewed every tracked file outside `node_modules` and `.next`:

- 5 pages, root layout, 3 layout components, 2 map components
- 6 API route handlers, Zustand store
- `package.json`, lockfile, `next.config.ts`, `tsconfig.json`, ESLint/PostCSS/Prettier config
- all Markdown documentation, `.gitignore`, public assets, git state

Method: read source first, derive behaviour, then compare against documentation claims. Every fix
was validated with the formatter, linter, type checker, unit tests, production build, and HTTP smoke
tests against `next start`. The audit was run twice: once before edits, once after.

Severity definitions:

| Level    | Meaning                                                                  |
| -------- | ------------------------------------------------------------------------ |
| CRITICAL | Crash, security exposure, or data corruption on a normal path            |
| HIGH     | Broken behaviour, misleading output, or material documentation falsehood |
| MEDIUM   | Accessibility, maintainability, drift risk, or missing guardrails        |
| LOW      | Polish, minor inconsistency, or accepted demo limitation                 |
| INFO     | Observation with no action required                                      |

---

## 3. Issue Inventory

### 3.1 Critical

| ID   | File / Area                     | Problem                                                                                          | Expected / Current                                                               | Fix                                                                                  | Status |
| ---- | ------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------ |
| C-01 | `src/app/api/heal/route.ts`     | `method.toUpperCase()` throws when `method` is a number/object; malformed JSON silently defaults | Expected `400` for invalid input. Current: unhandled `500` for non-string method | Added Zod `healRequestSchema` (`method` enum `dsu\|mst`, ranges) and `parseJsonBody` | Fixed  |
| C-02 | `src/app/api/simulate/route.ts` | Malformed `intensity` produced `NaN`/null metrics; invalid JSON fell back to defaults            | Expected finite metrics or `400`. Current: `NaN` resilience, `null` delay        | Added `simulateRequestSchema` with coercion + `0–100` clamp and JSON parse guard     | Fixed  |
| C-03 | `src/app/api/upload/route.ts`   | Accepted any file name; no extension or size enforcement despite UI claiming 50 MB               | Expected server-side rejection of non-images. Current: any string accepted       | Added `uploadRequestSchema` + shared `src/lib/uploads.ts` rules                      | Fixed  |
| C-04 | `package.json` / lockfile       | Next.js 15.5.19 carried a critical advisory (fix available in 15.5.29)                           | Expected no known critical direct dependency advisory                            | Upgraded Next.js to 15.5.29 and `eslint-config-next` to match; build re-validated    | Fixed  |

### 3.2 High

| ID   | File / Area                                       | Problem                                                                                                                   | Expected / Current                                         | Fix                                                                                                  | Status |
| ---- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------ |
| H-01 | `api/graph`, `MapComponent`                       | Node/edge data duplicated; map footer claimed 4 critical nodes while fixture had 6                                        | Expected one source of truth. Current: two copies drifting | Created `src/lib/network.ts`; both import it; counts derive from `networkStats`                      | Fixed  |
| H-02 | `src/app/page.tsx`                                | Upload failures only logged to console; non-2xx responses treated as success                                              | Expected visible error + no false success state            | Added `uploadError`, response checks, extension/size guard, resettable file input                    | Fixed  |
| H-03 | `extraction`, `graph`, `simulation` pages         | Fetch failures only `console.error`; spinner stops with no explanation                                                    | Expected inline, announced error                           | Added `role="alert"` error states and non-2xx handling on all three                                  | Fixed  |
| H-04 | `src/app/api/simulate/route.ts` + simulation page | API returned flood recommendations for every hazard; UI ignored them and hardcoded flood copy                             | Expected hazard-specific output rendered from the response | Recommendations keyed by disaster; `SimulationResult` extended; UI maps API `recommendations`        | Fixed  |
| H-05 | `src/components/layout/Navbar.tsx`                | Notification popover had no outside-click/Escape dismissal, no `aria-controls`, marked read on open                       | Expected keyboard-dismissible, non-destructive popover     | Added refs, outside-click + Escape handlers, focus return, `aria-controls`, explicit “Mark all read” | Fixed  |
| H-06 | `package.json`                                    | 9 declared dependencies were never imported                                                                               | Expected only used packages                                | Removed TanStack Query/Table, RHF, resolvers, CVA, clsx, date-fns, framer-motion, tailwind-merge     | Fixed  |
| H-07 | `next.config.ts`                                  | Empty config: `X-Powered-By` exposed, no security headers                                                                 | Expected basic hardening headers                           | Added `poweredByHeader: false`, `nosniff`, `DENY`, referrer policy, permissions policy               | Fixed  |
| H-08 | `README.md`, `docs/*`                             | Claimed pnpm, Docker, CI, Vitest/Playwright, Redux, TanStack, RHF, Framer Motion, dark mode, PWA, WCAG AA, `/api/extract` | Expected docs match code                                   | Rewrote all docs around the actual demo                                                              | Fixed  |
| H-09 | `TRANSFORMATION_SUMMARY.md`                       | Described non-existent files and unrelated repos; inflated scores                                                         | Expected accurate project docs                             | Deleted                                                                                              | Fixed  |
| H-10 | `src/app/graph/page.tsx`                          | Pipeline “tabs” changed highlight but rendered no different content                                                       | Expected working tabs or an honest progress rail           | Replaced with static `<ol>` progress rail reflecting heal state                                      | Fixed  |
| H-11 | `src/app/reports/page.tsx`                        | Export timer could fire after unmount                                                                                     | Expected cleanup                                           | Added `useRef` timer + `useEffect` cleanup, blocked concurrent exports                               | Fixed  |
| H-12 | `src/app/graph/page.tsx`                          | Centrality table used wrong node names and impossible degrees (N1 degree 4 vs actual 3)                                   | Expected labels/degrees consistent with fixture            | Labels from `networkNodes`, degree computed from `networkEdges`; panel labelled “Demo values”        | Fixed  |
| H-13 | `StatusBar`, reports, map footer                  | Fake live coordinates, “Sync healthy”, and contradictory bottleneck counts                                                | Expected honest static/demo labels and consistent counts   | Replaced with “Static demo / No live sync”, “Static snapshot”, derived counts                        | Fixed  |

### 3.3 Medium

| ID   | File / Area                               | Problem                                                                       | Expected / Current                                | Fix                                                                  | Status    |
| ---- | ----------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------- | --------- |
| M-01 | `src/app/page.tsx`                        | KPI strip hardcoded (14 components, 2.65 degree, 82.4 resilience)             | Expected values from store                        | Connected components, average degree, density, resilience now derive | Fixed     |
| M-02 | `src/app/extraction/page.tsx`             | Stepper used `hasExtracted ? "complete" : isExtracting ? "active" : "active"` | Dead ternary; state never reflected progress      | Explicit step statuses derived from `hasExtracted`                   | Fixed     |
| M-03 | `src/app/graph/page.tsx`                  | Success message always claimed “single connected component”                   | Expected message derived from metrics             | Branches on `connectedComponents === 1`, warns otherwise             | Fixed     |
| M-04 | `src/app/api/report/route.ts`             | Typo “Accidentage”; critical bottlenecks hardcoded 4                          | Expected correct copy and shared count            | Fixed typo; count from `networkStats.criticalNodeCount`              | Fixed     |
| M-05 | `src/store/useAppStore.ts`                | Dead state: `activePathId`, `setDisasterCoordinates`, `uploadedImage`         | Expected no unused API                            | Removed; upload setter renamed `setUploadedFileName`                 | Fixed     |
| M-06 | `src/store/useAppStore.ts`                | Notification IDs from `Date.now()` could collide                              | Expected unique IDs                               | `crypto.randomUUID()` with timestamp fallback                        | Fixed     |
| M-07 | `src/components/layout/Sidebar.tsx`       | Sensor always “Sentinel-2 L2A”, even for Cartosat-3 dataset                   | Expected metadata per dataset                     | Added `src/lib/datasets.ts`; dashboard and sidebar share it          | Fixed     |
| M-08 | Navbar, charts, map, slider               | `shadow-lg`/`shadow-sm`/tooltip shadows contradicted the flat design          | Expected no decorative shadows                    | Removed from popover, tooltips, marker dot, slider knob              | Fixed     |
| M-09 | Whole repo                                | No test runner despite docs claiming Vitest/Playwright                        | Expected at least unit tests for pure logic       | Added `node:test` suite (11 tests) and `npm test`                    | Fixed     |
| M-10 | Whole repo                                | Prettier config present but Prettier not installed                            | Expected reproducible formatting                  | Added Prettier 3 + `format`/`format:check`                           | Fixed     |
| M-11 | `package.json`                            | `zod` declared but unused                                                     | Expected use or removal                           | Now powers all request validation                                    | Fixed     |
| M-12 | `next.config.ts`                          | No Content-Security-Policy                                                    | Expected CSP for production                       | Not added: requires Next inline-script and tile-origin work          | Remaining |
| M-13 | `package-lock.json`                       | 14 transitive advisories (7 moderate, 6 high, 1 critical)                     | Expected zero known advisories                    | Next/Zod direct issues fixed; remaining are dev/build transitive     | Remaining |
| M-14 | All pages                                 | `useAppStore()` without selectors re-renders every consumer                   | Expected selector subscriptions                   | Deferred: low impact at this scale; documented                       | Remaining |
| M-15 | `public/screenshots/*`                    | Screenshots show the pre-redesign UI                                          | Expected current UI                               | Not regenerated (no browser capture in this environment)             | Remaining |
| M-16 | Tests                                     | No component, API-route, or E2E tests                                         | Expected broader coverage                         | Deferred; only pure `src/lib` logic is covered                       | Remaining |
| M-17 | App shell                                 | No `error.tsx`/`loading.tsx` boundaries                                       | Expected graceful runtime failure                 | Deferred; mock app has few failure surfaces                          | Remaining |
| M-18 | Reports brief vs map                      | Brief describes 142 nodes/188 edges while map shows 12 nodes/11 edges         | Expected consistent scope or explicit explanation | Different aggregate scopes; documented as demo narrative             | Remaining |
| M-19 | `api/graph`, `api/report`                 | Endpoints are not consumed by any page                                        | Expected use or removal                           | Kept as documented public demo endpoints                             | Remaining |
| M-20 | `src/app/simulation/page.tsx`             | `selectedNode` is a hardcoded N2 record                                       | Expected node derived from fixture                | Deferred; values currently match the fixture                         | Remaining |
| M-21 | All API routes                            | Artificial 600–1200 ms delays                                                 | Expected honest but responsive demo               | Kept to make loading states visible; labelled mock                   | Accepted  |
| M-22 | Repo                                      | No CI workflow                                                                | Expected lint/typecheck/test/build automation     | Out of scope; docs no longer claim CI exists                         | Remaining |
| M-23 | Repo                                      | No Dockerfile                                                                 | Expected container support if documented          | Docs now state none is included                                      | Accepted  |
| M-24 | Navbar                                    | Fictional analyst identity (“A. Bharat”, “AB”)                                | Expected demo persona or real auth                | Left as a demo persona; no auth exists                               | Accepted  |
| M-25 | `tsconfig.json`, `src/lib/api-schemas.ts` | `.ts` import extension needed for `node:test`                                 | Expected bundler-compatible tests                 | Enabled `allowImportingTsExtensions`; Next build verified            | Accepted  |
| M-26 | `/api/upload`                             | Trusts client-declared name/size; no multipart upload                         | Expected real file handling in production         | Out of scope for a mock endpoint; client guard added                 | Accepted  |

### 3.4 Low / Info

| ID   | Area                   | Observation                                                                        | Status    |
| ---- | ---------------------- | ---------------------------------------------------------------------------------- | --------- |
| L-01 | Simulation footer copy | Referred to a “network table below the map” that is a static node summary          | Fixed     |
| L-02 | `MapComponent`         | Healed edges are gated by `showDisconnectedRoads` rather than `showRoads`          | Remaining |
| L-03 | `MapComponent`         | Measure points render as 10 m circles; hard to see at city zoom                    | Remaining |
| L-04 | Static lists           | `key={index}` on fixed polylines/markers; safe because data is immutable           | Accepted  |
| L-05 | Store                  | No persistence; state resets on reload                                             | Accepted  |
| L-06 | App                    | No authentication or user data                                                     | Accepted  |
| L-07 | App                    | No dark mode                                                                       | Accepted  |
| L-08 | App                    | Accessibility improved but not audited against WCAG                                | Remaining |
| L-09 | API                    | No rate limiting                                                                   | Accepted  |
| I-01 | API layer              | All six handlers are intentionally mock; only `/api/report.generatedAt` is dynamic | Info      |
| I-02 | Version                | `package.json` is `0.1.0`; status bar matches                                      | Info      |
| I-03 | Environment            | No `process.env` reads; no `.env` required                                         | Info      |
| I-04 | Assets                 | `public/screenshots` retained but unreferenced by README                           | Info      |
| I-05 | Tests                  | `node:test` emits a module-type warning without the suppression flag               | Info      |

**Totals:** 4 critical, 13 high, 26 medium, 9 low, 5 informational (57 findings). Of these, 29 are
fixed, 13 remain open, 10 are accepted demo limitations, and 5 are informational.

---

## 4. Fixed Issues (Detail)

### 4.1 Input validation and error contracts

- `src/lib/api-schemas.ts` defines `uploadRequestSchema`, `healRequestSchema`, and
  `simulateRequestSchema`, plus shared `DisasterType` / `SimulationRecommendation` types.
- `src/lib/http.ts` parses JSON and returns a `400` with `{ success: false, error, issues }` for
  malformed bodies and schema failures. Handlers no longer throw or emit `NaN`.
- `src/lib/uploads.ts` centralises allowed extensions and the 50 MB limit for both the dropzone and
  the API schema.
- `/api/heal` now uses the validated enum before `toUpperCase()`, removing the crash path.

### 4.2 Network data consolidation

- `src/lib/network.ts` holds 12 nodes, 11 edges, 6 critical nodes, 2 isolated nodes, baseline and
  alternative paths, and `networkStats`.
- `/api/graph`, `MapComponent`, `/api/report`, `/reports`, and `/simulation` consume it.
- Map accessibility text, footer counts, and the report's critical-bottleneck number now derive from
  the same values.

### 4.3 Client error handling

- Dashboard upload: extension/size validation, non-2xx detection, inline `role="alert"` error, and
  input reset so the same file can be retried.
- Extraction, graph healing, simulation: `res.ok` + `data.success` checks and announced inline
  errors instead of silent console logging.

### 4.4 Simulation honesty

- Recommendations are hazard-specific in the API and rendered from `simulationResult.recommendations`
  instead of hardcoded flood copy.
- Results panel distinguishes “Baseline network” from “Latest run” based on the stored result.
- The map footer and accessible summary use fixture-derived counts.

### 4.5 Accessibility and interaction

- Notification popover: outside-click and Escape dismissal, focus returned to the bell, `aria-controls`,
  `aria-haspopup`, and an explicit “Mark all read” action instead of marking on open.
- Graph pipeline strip is a semantic `<ol>` with `aria-current` rather than fake tabs.
- Extraction slider retains keyboard support (`Arrow`, `Home`, `End`) and now has a truthful stepper.
- Flat design restored by removing decorative shadows.

### 4.6 Dependencies and tooling

- Removed nine unused runtime packages.
- Upgraded Next.js 15.5.19 → 15.5.29 (critical advisory) and `eslint-config-next` to match.
- Upgraded Zod to the patched 4.x release.
- Added Prettier, `typecheck`, `test`, `format`, and `format:check` scripts.
- Added 11 `node:test` cases covering upload rules and request schemas.

### 4.7 Documentation

- `README.md` rewritten around the real demo, commands, routes, and limitations.
- `docs/API.md` rewritten with actual request/response shapes, defaults, ranges, and the `400`
  contract; corrected the `/api/extract` → `/api/segment` error.
- `docs/Architecture.md`, `TechStack.md`, `Development.md`, `Deployment.md`, `Contributing.md`, and
  `FutureScope.md` rewritten to match the tree.
- `CHANGELOG.md` reset to real 0.1.0 + Unreleased entries.
- `SECURITY.md` and `CODE_OF_CONDUCT.md` no longer use placeholder email addresses.
- `AGENTS.md` updated for the new modules, tests, and docs policy.
- `TRANSFORMATION_SUMMARY.md` deleted.

---

## 5. Remaining Issues

| Issue                                 | Why it remains                                                                                                     | Recommendation                                                                |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| No CSP                                | Next.js inline scripts and Leaflet tile origins need deliberate allow-listing                                      | Add a report-only CSP first, then enforce after observing violations          |
| Transitive advisories (14)            | Mostly ESLint/Tailwind/PostCSS build tooling; `npm audit fix` is blocked by the environment’s package-fetch policy | Re-run `npm audit fix` in a normal network environment; track `cross-spawn`   |
| Whole-store subscriptions             | Refactoring every consumer to selectors is broad and not needed at this scale                                      | Introduce selectors incrementally, starting with `Navbar` and `StatusBar`     |
| Stale screenshots                     | No browser automation available to recapture them                                                                  | Regenerate after the redesign is committed                                    |
| No component/API/E2E tests            | Requires a DOM test stack and route harness                                                                        | Add Playwright for the five routes and API contract tests                     |
| No error boundaries                   | Mock app has limited runtime failure modes                                                                         | Add `error.tsx` per route group when real data arrives                        |
| Report narrative vs map scale         | The brief describes a larger aggregate than the 12-node demo fixture                                               | Label the brief as an aggregate or generate it from the fixture               |
| Unused `/api/graph` and `/api/report` | Useful as documented demo contracts even if pages render from local data                                           | Either consume them or mark them clearly as integration examples              |
| Hardcoded simulation node             | Values currently match the fixture                                                                                 | Derive from `networkNodes` + computed degree when centrality becomes real     |
| Map healed-edge gating                | Cosmetic prop semantics                                                                                            | Split `showHealedEdges` from `showDisconnectedRoads`                          |
| Measure marker size                   | Cosmetic at city zoom                                                                                              | Scale marker radius by zoom or use a DivIcon                                  |
| Accessibility not audited             | Improved focus/ARIA/live regions, but no screen-reader or WCAG pass                                                | Run axe plus a manual keyboard/screen-reader audit before claiming compliance |
| No CI, Docker, auth, persistence      | Out of scope for a frontend demo                                                                                   | Add only alongside real backend work                                          |

---

## 6. Validation Results

All commands run from the repository root on Node 26.13.1 / npm 12.2.3, after the final edits.

| Check                 | Command                    | Result                                                                |
| --------------------- | -------------------------- | --------------------------------------------------------------------- |
| Formatting            | `npm run format:check`     | Pass (see note)                                                       |
| Linting               | `npm run lint`             | Pass, no warnings                                                     |
| Type checking         | `npm run typecheck`        | Pass                                                                  |
| Unit tests            | `npm test`                 | 11/11 pass                                                            |
| Production build      | `npm run build`            | Pass on Next.js 15.5.29; all 5 pages and 6 API routes built           |
| Production smoke test | `next start` + HTTP script | 17/17 checks pass                                                     |
| Dependency audit      | `npm audit`                | 14 advisories remain (7 moderate, 6 high, 1 critical), all transitive |

Smoke coverage:

- `/`, `/extraction`, `/graph`, `/simulation`, `/reports` return `200`.
- Security headers present; `X-Powered-By` absent.
- `/api/graph` returns 12 nodes / 11 edges.
- `/api/upload` rejects `.pdf` (400) and accepts `.png` (200).
- `/api/heal` rejects non-string method (400) and applies defaults (200).
- `/api/simulate` rejects out-of-range intensity, malformed JSON, and unknown hazards (400); returns
  finite metrics and hazard-specific recommendations (200).
- `/api/report` has no typo and reports 6 critical bottlenecks.
- Dashboard HTML contains the shared region and sensor metadata.

Bundle sizes (First Load JS): `/` 128 kB, `/extraction` 133 kB, `/graph` 128 kB, `/reports` 235 kB,
`/simulation` 243 kB. Recharts accounts for most of the two heaviest routes.

**Not validated:** visual regression, real browser interaction, screen-reader output, mobile
hardware, Docker (no Dockerfile), and real model/graph behaviour (none exists).

---

## 7. Architecture Concerns

1. **All-client rendering.** Every page is `"use client"`; there is no server-side data layer. This is
   appropriate for a demo but means no streaming, no server caching, and no SEO content per route.
2. **Store coupling.** Components read the entire Zustand store. Any change re-renders the navbar,
   sidebar, status bar, and page. Selectors are the next meaningful performance refactor.
3. **Mock handlers as contracts.** Request validation is real; response types are not shared with the
   client. `SimulationResult` is manually extended. A shared response schema (Zod) would prevent the
   next drift.
4. **Two data scales.** The 12-node map fixture and the 142-node report narrative coexist without an
   explicit relationship. This is documented, but a real system needs one graph source.
5. **Test seam.** `node:test` runs only pure `src/lib` modules. The `.ts` import extension in
   `api-schemas.ts` is a deliberate trade-off to avoid a bundler for tests; it is verified by the
   Next build but is unusual.
6. **No failure boundaries.** A thrown error in a chart or map unmounts the route. Mock data makes
   this unlikely, but real integrations will need boundaries.

---

## 8. Security Findings

- **No secrets committed.** No API keys, tokens, or credentials. The only previously present values
  were placeholder emails in `SECURITY.md` / `CODE_OF_CONDUCT.md` and a placeholder `sk-...` in the
  old README; all were removed. No rotation is required.
- **Input handling hardened.** All JSON bodies are parsed and validated; malformed input returns
  `400` rather than crashing or producing invalid metrics.
- **Headers added.** `nosniff`, `DENY` framing, strict-origin referrer policy, restrictive
  permissions policy, and no `X-Powered-By`.
- **Dependency risk reduced.** The critical Next.js advisory was resolved by upgrading to 15.5.29.
  Remaining advisories are transitive dev/build dependencies; the one critical item is `cross-spawn`
  via ESLint. They are not reachable from runtime request handling.
- **Not present by design:** authentication, authorization, CSRF protection, rate limiting, CSP,
  and file storage. The app accepts no real uploads and stores no user data, so these are scope
  gaps rather than regressions. Do not deploy this as a public processing service without them.

---

## 9. Performance Findings

- **Bundle weight:** `/simulation` (243 kB) and `/reports` (235 kB) are dominated by Recharts. If
  those charts are not above the fold, dynamic-import them or replace them with lightweight SVG.
- **Leaflet isolation:** maps are dynamically imported with `ssr: false`, so the map bundle does not
  affect the dashboard or extraction routes. This is the right pattern and should be preserved.
- **Re-render breadth:** whole-store subscriptions cause cross-shell re-renders on every state change.
  At five routes and a dozen nodes the cost is negligible; it will matter with live telemetry.
- **Artificial latency:** handlers wait 600–1200 ms to make loading states visible. This is honest
  demo behaviour, not a performance bug, but it makes the app feel slower than its data layer.
- **Fonts/images:** `next/font` self-hosts Fira Sans/Code; `next/image` is used for the extraction
  imagery. Both are appropriate.
- **No memoisation:** static tables and chart series are recreated per render. Not worth fixing until
  data becomes dynamic.

---

## 10. Documentation Findings

The original documentation was the largest source of misinformation in the repository:

- README claimed pnpm, Redux, TanStack Query/Table, React Hook Form, Framer Motion, Vitest,
  Playwright, Docker, `.env.example`, dark mode, PWA, WCAG AA, and a `/api/extract` endpoint. None
  existed.
- `docs/API.md` documented request shapes that did not match the handlers (multipart upload,
  session IDs, different healing payloads).
- `docs/TechStack.md` listed removed libraries as active.
- `docs/Development.md` listed stale palette values (`#2563EB`, `#22C55E`, `#EF4444`).
- `docs/Deployment.md` instructed readers to create a Dockerfile that was never in the repo.
- `TRANSFORMATION_SUMMARY.md` described files in other repositories and non-existent CI workflows.

All of the above were rewritten or removed. Remaining documentation debt is limited to stale
screenshots and the absence of a CI/Docker guide, both explicitly noted rather than invented.

---

## 11. Final Health Summary

| Dimension            | Assessment                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| Correctness          | Good for a demo. Mock endpoints are deterministic and now validate input.                        |
| Type safety          | Strong. Strict TypeScript, no `any`, shared request types, clean `tsc`.                          |
| Error handling       | Adequate on user-initiated actions; no route-level boundaries.                                   |
| Accessibility        | Improved materially (labels, focus, keyboard dismissal, live regions); not WCAG-audited.         |
| Security             | Reasonable for a demo: no secrets, validated input, security headers, critical advisory fixed.   |
| Performance          | Acceptable; two chart-heavy routes are the only outliers.                                        |
| Testing              | Pure logic covered (11 tests); no component, route, or E2E coverage.                             |
| Documentation        | Now matches the code and states limitations plainly.                                             |
| Maintainability      | Good structure and shared fixtures; store subscriptions and untyped responses are the main debt. |
| Production readiness | **Not production-ready as a GIS platform.** Suitable as a portfolio/demo frontend.               |

**Bottom line:** the repository no longer overstates what it does. The frontend is coherent, typed,
validated, documented, and builds cleanly. The remaining risk is concentrated in the missing backend
and in the usual demo-scope gaps (no auth, no CSP, no persistence, limited tests) — all of which are
now documented instead of hidden.

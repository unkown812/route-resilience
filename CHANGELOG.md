# Changelog

All notable changes to Route Resilience are documented here. The project follows
[Semantic Versioning](https://semver.org/spec/v2.0.0.html) and
[Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

### Added

- Shared network fixture (`src/lib/network.ts`) consumed by both `/api/graph` and the map.
- Zod request schemas and a `parseJsonBody` helper; invalid input now returns `400` with an issue
  list instead of producing `NaN` metrics or throwing.
- Client-side upload validation (extension, empty file, 50 MB limit) with inline errors.
- Inline error states for segmentation, healing, and simulation failures.
- Security headers and `poweredByHeader: false` in `next.config.ts`.
- `node:test` suite for upload rules and request schemas, plus `typecheck`, `test`, `format`, and
  `format:check` scripts.
- Disaster-specific simulation recommendations, rendered from the API response.
- Keyboard and outside-click dismissal for the notification panel.

### Changed

- Redesigned the interface around a warm neutral canvas, a single blue accent, flat 1px borders, and
  Fira Sans/Fira Code typography. Removed gradients, shadows, blur, and decorative animation.
- Dashboard KPIs now derive from store state instead of hardcoded numbers.
- Graph pipeline strip is a static progress rail rather than fake tabs.
- Documentation rewritten to match the code; removed claims about Docker, CI, Vitest/Playwright,
  Redux, TanStack, Framer Motion, auth, and a Python backend.

### Fixed

- `/api/heal` no longer throws on a non-string `method`.
- `/api/simulate` no longer returns `NaN` for malformed intensity.
- `/api/report` typo ("Accidentage") and its critical-bottleneck count now match the network fixture.
- Map footer counts match the rendered network.
- Export timer on `/reports` is cleaned up on unmount.

### Removed

- Unused dependencies: `@hookform/resolvers`, `@tanstack/react-query`, `@tanstack/react-table`,
  `class-variance-authority`, `clsx`, `date-fns`, `framer-motion`, `react-hook-form`,
  `tailwind-merge`.
- Misleading `TRANSFORMATION_SUMMARY.md`.

## [0.1.0] - 2026-07-01

### Added

- Initial demo: five App Router pages, shared shell, Leaflet map, mock API routes, Zustand store.
- Before/after extraction slider, graph healing controls, disaster simulation, and report history.

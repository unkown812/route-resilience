# Architecture

Route Resilience is a client-rendered Next.js dashboard wrapped around mock HTTP endpoints. The
architecture is deliberately small: one store, one shared network fixture, and six route handlers.

```
Browser
  └─ Next.js App Router (all pages are client components)
       ├─ Zustand store (src/store/useAppStore.ts)
       ├─ Leaflet map (client-only, dynamic import)
       └─ fetch → Route Handlers (src/app/api/*)
                     ├─ Zod validation (src/lib/api-schemas.ts)
                     └─ Static demo payloads + src/lib/network.ts
```

## Layers

### Presentation

- `src/app/layout.tsx` composes the shell: `Navbar`, `Sidebar`, `StatusBar`, and the page slot.
- Pages: `/` (dashboard), `/extraction`, `/graph`, `/simulation`, `/reports`.
- All pages use `"use client"` because they read the store and run browser interactions.
- Shared visual classes (`.panel`, `.btn-primary`, `.table`, `.badge-*`, …) live in
  `src/app/globals.css`. Tailwind v4 is CSS-first, so there is no `tailwind.config.*`.

### State

`src/store/useAppStore.ts` is the only store. It holds:

- the selected dataset and upload state,
- extraction metrics, slider position, and overlay opacity,
- graph metrics and healing controls,
- the latest simulation result and hazard selection,
- seeded analyses, notifications, and report history.

State is in memory only and resets on reload. Components currently read the whole store
(`useAppStore()` without a selector). At this size that is acceptable, but it re-renders every
consumer on any change; selectors are the obvious next refactor.

### Network fixture

`src/lib/network.ts` is the single source of truth for the demo road network: 12 nodes, 11 edges
(10 connected + 1 isolated pair), 6 critical nodes, and the baseline/alternative routes used by the
simulation map. `src/app/api/graph/route.ts` and `src/components/maps/MapComponent.tsx` both import
it, which removes the copy that previously drifted between the API and the map.

### API

- `src/lib/http.ts` parses JSON and validates it against a Zod schema. Malformed JSON and schema
  failures both return `400` with a list of issues.
- `src/lib/api-schemas.ts` defines the request contracts (`upload`, `heal`, `simulate`) and the
  shared `DisasterType` / `SimulationRecommendation` types.
- `src/app/api/*` handlers await a short delay, then return fixed payloads. `/api/report` is the only
  handler with a dynamic value (`generatedAt`).

### Mapping

Leaflet touches `window` at import time, so maps are only mounted through
`src/components/maps/MapContainer.tsx`, which uses `next/dynamic` with `ssr: false`. Never import
`MapComponent` directly from a page or server component.

The map draws polylines from the shared fixture rather than fetching GeoJSON. That keeps the demo
instant and offline-friendly; the `/api/graph` endpoint exists for consumers that want JSON.

## Request flow

```
User action
  → component handler
  → fetch("/api/…", { body: JSON })
  → parseJsonBody(request, schema)
      ├─ invalid → 400 { success: false, error, issues }
      └─ valid   → static result
  → Zustand update
  → re-render (map, tables, charts)
```

## Deliberate constraints

- No server state, database, auth, or file storage.
- No real segmentation, DSU/MST, or pathfinding. The UI labels these as demo outputs.
- No environment variables. Deployment needs no configuration.
- No test runner beyond `node:test` over the pure `src/lib` modules; there is no DOM/component
  testing setup.

## Future backend

`docs/FutureScope.md` describes the intended FastAPI + PyTorch + NetworkX backend. None of it is
implemented, and nothing in the current code imports or expects it. The mock handlers are shaped so
they could be replaced by real services without changing the pages, but that is a design intention,
not a current capability.

# Route Resilience

A Next.js dashboard for exploring a GIS road-network workflow: satellite image registration, road
segmentation metrics, graph healing, disaster simulation, and reporting.

**This repository is a frontend demo.** Every `/api/*` route returns hardcoded data after a short
delay. There is no segmentation model, no graph database, no routing engine, and no persistence.
The UI is honest about that: it labels itself "Demo data" rather than implying live processing.

## Quick start

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. No environment variables are required — nothing in the source reads
`process.env`.

Requires Node.js 20 or newer and npm (the committed `package-lock.json` is authoritative; do not mix
package managers).

## Scripts

| Command                | What it does                              |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | Turbopack dev server on port 3000         |
| `npm run build`        | Production build (Turbopack)              |
| `npm start`            | Serve the production build                |
| `npm run lint`         | ESLint (flat config)                      |
| `npm run typecheck`    | `tsc --noEmit`                            |
| `npm test`             | Node test runner over `src/lib/*.test.ts` |
| `npm run format`       | Prettier write                            |
| `npm run format:check` | Prettier check                            |

## Screens

| Route         | Purpose                                                                |
| ------------- | ---------------------------------------------------------------------- |
| `/`           | Dashboard: upload, KPI strip, analyses table, pipeline status          |
| `/extraction` | Before/after segmentation slider, inference details, metric table      |
| `/graph`      | Healing controls (DSU/MST), network metrics, centrality table          |
| `/simulation` | Hazard selection, intensity, Leaflet map, results, delay charts        |
| `/reports`    | Scenario comparison, report history, print brief, mock export feedback |

## Architecture at a glance

- Next.js 15 App Router, all pages are client components.
- One Zustand store (`src/store/useAppStore.ts`), seeded with mock records, no persistence.
- The demo road network lives in `src/lib/network.ts` and is shared by the mock `/api/graph` route
  and the Leaflet map, so the two cannot drift apart.
- Request bodies are validated with Zod in `src/lib/api-schemas.ts`; malformed JSON and invalid
  fields return `400` with an `issues` array instead of silently falling back to defaults.
- Leaflet is browser-only and is mounted through `src/components/maps/MapContainer.tsx`
  (`dynamic(..., { ssr: false })`).
- Tailwind CSS v4 is CSS-first: tokens and shared classes are in `src/app/globals.css`. There is no
  `tailwind.config.*`.

See [`docs/Architecture.md`](docs/Architecture.md) for the full picture and
[`docs/API.md`](docs/API.md) for endpoint contracts.

## Mock API

| Endpoint        | Method | Input                                                |
| --------------- | ------ | ---------------------------------------------------- |
| `/api/upload`   | POST   | `{ name, size? }` — image extension required         |
| `/api/segment`  | POST   | none                                                 |
| `/api/heal`     | POST   | `{ method?: "dsu" \| "mst", threshold?, strength? }` |
| `/api/simulate` | POST   | `{ disaster?, intensity? }`                          |
| `/api/graph`    | GET    | none                                                 |
| `/api/report`   | GET    | none                                                 |

Every response is static demo data. Validation is real, processing is not.

## Design system

Warm neutral canvas (`#f5f5f2`), white surfaces, one blue accent (`#1d4ed8`), amber for warnings
(`#b45309`), red for critical state (`#b91c1c`). Fira Sans for UI, Fira Code for IDs and metrics.
Flat 1px borders, radii ≤ 8px, no gradients, shadows, blur, or decorative animation.

## Limitations

- No backend, database, auth, or file storage. Uploads are validated client-side and then discarded.
- No real segmentation, graph algorithm, or routing implementation.
- Screenshots in `public/screenshots/` predate the current redesign.
- The app is a single static locale and has no dark mode.
- Accessibility has been improved (focus states, ARIA labels, keyboard dismissal) but has not been
  audited against WCAG.

Planned work is tracked in [`docs/FutureScope.md`](docs/FutureScope.md) and is explicitly not
implemented.

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). Run `npm run lint`, `npm run typecheck`, `npm test`, and
`npm run build` before opening a pull request.

## Security

See [`SECURITY.md`](SECURITY.md). No secrets are stored in this repository.

## License

MIT — see [`LICENSE`](LICENSE).

# AGENTS.md

Next.js 15 App Router dashboard for GIS road extraction, graph healing, and disaster simulation. It is a **frontend demo**: every API route returns hardcoded mock data.

## Commands

- `npm install` — `package-lock.json` is committed; use npm, not pnpm.
- `npm run dev` — Turbopack dev server on `http://localhost:3000`.
- `npm run build` — production build (also Turbopack).
- `npm run lint` — ESLint flat config; add `--fix` via `npx eslint --fix .`.
- `npm run typecheck` — `tsc --noEmit`.
- `npm test` — Node test runner over `src/lib/*.test.ts` (11 tests: upload rules + Zod schemas).
- `npm run format` / `npm run format:check` — Prettier.

## Docs are honest now — keep them that way

`README.md` and `docs/*` describe only what exists. There are no env vars read by the code, so no setup is required beyond `npm install`. Do not reintroduce claims about Docker, CI, Vitest/Playwright, Redux, TanStack Query/Table, Framer Motion, auth, or a Python backend — none are present.

## Architecture

- All pages are client components (`"use client"`): `/`, `/extraction`, `/graph`, `/simulation`, `/reports`.
- `src/store/useAppStore.ts` is the single Zustand store. It is seeded with mock records and has no persistence; state resets on reload. Components read the whole store without selectors — acceptable at this size, but a known re-render cost.
- `src/app/api/*` handlers (`upload`, `segment`, `heal`, `simulate`, `graph`, `report`) simulate latency with `setTimeout` and return fixed payloads. Real logic does not exist yet.
- Request validation: define a schema in `src/lib/api-schemas.ts` and parse with `parseJsonBody` from `src/lib/http.ts`. Invalid input must return `400`, never `NaN` or a thrown error.
- The demo road network lives once in `src/lib/network.ts`. Both `src/app/api/graph/route.ts` and `src/components/maps/MapComponent.tsx` import it; never re-declare node/edge fixtures in a page.
- Leaflet is browser-only. Mount maps only through `src/components/maps/MapContainer.tsx`, which uses `dynamic(..., { ssr: false })`. Do not import `MapComponent` directly into a server component or page.
- Path alias: `@/*` → `src/*`. Inside `src/lib`, tests import with relative `.ts` paths so `node:test` can resolve them without a bundler.
- Security headers and `poweredByHeader: false` are set in `next.config.ts`.

## UI conventions

- Tailwind CSS v4 is CSS-first: there is no `tailwind.config.*`. Theme tokens live in `src/app/globals.css` under `:root` and `@theme`.
- Reuse the shared classes in `globals.css`: `.panel`, `.panel-head`, `.panel-title`, `.btn-primary`, `.btn-secondary`, `.icon-btn`, `.input`, `.table`, `.badge-*`, `.field-label`, `.range`.
- Typography is Fira Sans (`font-sans`) and Fira Code (`font-mono`). Use `font-mono tabular-nums` for IDs, metrics, and coordinates.
- The visual language is deliberately restrained: 1px borders, radii ≤ 8px, no gradients, glass/blur, pulse/ping/bounce decoration, or rainbow icon tiles. One blue accent; amber and red are reserved for warning/critical state.
- Prettier is a dev dependency (`.prettierrc`: double quotes, semicolons, width 100). Run `npm run format` after edits.

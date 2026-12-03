# AGENTS.md

Next.js 15 App Router dashboard for GIS road extraction, graph healing, and disaster simulation. It is a **frontend demo**: every API route returns hardcoded mock data.

## Commands

- `npm install` — `package-lock.json` is committed; use npm, not pnpm.
- `npm run dev` — Turbopack dev server on `http://localhost:3000`.
- `npm run build` — production build (also Turbopack).
- `npm run lint` — ESLint flat config; add `--fix` via `npx eslint --fix .`.
- `npx tsc --noEmit` — typecheck (no dedicated script).
- No test runner is configured. There is no `npm test`, Vitest, or Playwright setup.

## Docs are aspirational — verify against files

`README.md` and `docs/Deployment.md` mention pnpm, Vitest/Playwright, Docker, `.env.example`, and CI workflows. None of those exist. There are no env vars read by the code, so no setup is required beyond `npm install`. Trust `package.json` and the source tree over prose.

## Architecture

- All pages are client components (`"use client"`): `/`, `/extraction`, `/graph`, `/simulation`, `/reports`.
- `src/store/useAppStore.ts` is the single Zustand store. It is seeded with mock records and has no persistence; state resets on reload.
- `src/app/api/*` handlers (`upload`, `segment`, `heal`, `simulate`, `graph`, `report`) simulate latency with `setTimeout` and return fixed payloads. Real logic does not exist yet.
- Graph node/edge data is duplicated in `src/app/api/graph/route.ts` and `src/components/maps/MapComponent.tsx`; update both when changing the network.
- Leaflet is browser-only. Mount maps only through `src/components/maps/MapContainer.tsx`, which uses `dynamic(..., { ssr: false })`. Do not import `MapComponent` directly into a server component or page.
- Path alias: `@/*` → `src/*`.

## Styling

- Tailwind CSS v4 is CSS-first: there is no `tailwind.config.*`. Theme tokens live in `src/app/globals.css` under `:root` and `@theme`.
- Use the existing semantic utilities (`bg-background`, `text-primary`, `text-muted`, `font-heading`, `font-body`, `font-numbers`) rather than raw colors.
- Prettier config exists (`.prettierrc`: double quotes, semicolons, width 100) but Prettier is not a dependency; `npx prettier` downloads it.

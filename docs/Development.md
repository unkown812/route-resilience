# Development Guide

## Prerequisites

- Node.js 20 or newer (developed on Node 26).
- npm. `package-lock.json` is committed; do not switch package managers.

No environment variables are read by the code, so there is nothing to configure.

## Setup

```bash
npm install
npm run dev
```

The dev server runs on <http://localhost:3000>. If the port is busy, Next.js picks the next free
port and prints it.

## Scripts

```bash
npm run dev          # Turbopack dev server
npm run build        # production build
npm start            # serve the production build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm test             # node:test over src/lib/*.test.ts
npm run format       # Prettier write
npm run format:check # Prettier check
```

## Where things live

| Path                       | Contents                                         |
| -------------------------- | ------------------------------------------------ |
| `src/app/*/page.tsx`       | The five screens                                 |
| `src/app/layout.tsx`       | Shell: navbar, sidebar, status bar               |
| `src/app/globals.css`      | Design tokens and shared component classes       |
| `src/app/api/*/route.ts`   | Mock route handlers                              |
| `src/lib/network.ts`       | Demo road network, routes, and derived stats     |
| `src/lib/api-schemas.ts`   | Zod request schemas and shared types             |
| `src/lib/http.ts`          | JSON parsing + validation helper                 |
| `src/lib/uploads.ts`       | Upload extension/size rules shared by UI and API |
| `src/store/useAppStore.ts` | The single Zustand store                         |
| `src/components/maps/*`    | Leaflet map and its client-only wrapper          |

## Conventions

- Keep TypeScript strict; avoid `any`. Prefer types inferred from Zod schemas where a contract is
  shared between client and server.
- Read the network fixture from `src/lib/network.ts`; never hardcode node or edge data in a page.
- Mount maps only through `MapContainer` (`ssr: false`).
- Use the shared classes in `globals.css` (`.panel`, `.panel-head`, `.panel-title`, `.btn-primary`,
  `.btn-secondary`, `.icon-btn`, `.input`, `.table`, `.badge-*`, `.field-label`, `.range`) instead of
  inventing new ones.
- Use `font-mono tabular-nums` for IDs, metrics, and coordinates.
- Validate new API inputs with a Zod schema and `parseJsonBody`; return `400` on bad input.

## Design tokens

Defined in `src/app/globals.css`:

| Token             | Value     | Use                  |
| ----------------- | --------- | -------------------- |
| `--background`    | `#f5f5f2` | Page canvas          |
| `--surface`       | `#ffffff` | Panels and cards     |
| `--foreground`    | `#18181b` | Primary text         |
| `--muted`         | `#666a70` | Secondary text       |
| `--border`        | `#e4e4df` | 1px dividers         |
| `--primary`       | `#1d4ed8` | Single blue accent   |
| `--primary-hover` | `#1e40af` | Accent hover         |
| `--success`       | `#15803d` | Healthy state        |
| `--warning`       | `#b45309` | Warning state        |
| `--danger`        | `#b91c1c` | Critical state       |
| `--rail`          | `#141517` | Left navigation rail |

Radii are capped at 8px. The visual language is flat: 1px borders, no gradients, shadows, blur, or
decorative animation.

## Testing

`npm test` runs the built-in Node test runner over `src/lib/*.test.ts`. The suite covers upload
validation and the Zod request schemas. There is no DOM or component test setup, and no E2E runner.
If you add a test, keep it in `src/lib/` and import with a relative path so `node:test` can resolve
it without a bundler.

## Before opening a pull request

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

All four must pass. See [`../CONTRIBUTING.md`](../CONTRIBUTING.md) for branch and commit conventions.

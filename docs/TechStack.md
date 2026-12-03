# Technology Stack

Versions reflect `package.json` at the time of writing. Run `npm ls --depth=0` for the exact
installed tree.

## Runtime

| Package      | Version | Role                                            |
| ------------ | ------- | ----------------------------------------------- |
| `next`       | 15.5.x  | App Router, route handlers, Turbopack dev/build |
| `react`      | 19.1.x  | UI runtime                                      |
| `react-dom`  | 19.1.x  | DOM renderer                                    |
| `typescript` | 5.x     | Type checking (`npm run typecheck`)             |
| `zustand`    | 5.x     | Single client store                             |
| `zod`        | 4.x     | Request validation and shared inferred types    |

## UI and visualization

| Package         | Version | Role                                                |
| --------------- | ------- | --------------------------------------------------- |
| `tailwindcss`   | 4.x     | CSS-first styling via `@import` and `@theme`        |
| `lucide-react`  | 1.x     | Icons                                               |
| `recharts`      | 3.x     | Bar and line charts on `/simulation` and `/reports` |
| `leaflet`       | 1.9.x   | Map engine                                          |
| `react-leaflet` | 5.x     | React bindings for Leaflet                          |

Fonts are loaded with `next/font/google`: Fira Sans for UI text, Fira Code for identifiers and
metrics.

## Tooling

| Tool                        | Role                                      |
| --------------------------- | ----------------------------------------- |
| ESLint 9 (flat config)      | `npm run lint`                            |
| Prettier 3                  | `npm run format` / `npm run format:check` |
| `node:test` + `node:assert` | `npm test` over `src/lib/*.test.ts`       |
| Next.js build               | `npm run build` (also runs type checking) |

## Not in this project

The following appear in older docs or aspirational notes but are **not** dependencies and are not
used: Redux, TanStack Query/Table, React Hook Form, Framer Motion, Vitest, Playwright, Docker,
PostgreSQL/PostGIS, FastAPI, PyTorch, NetworkX, WebSockets, and any authentication or telemetry
service. Adding them would require real implementation work, not just configuration.

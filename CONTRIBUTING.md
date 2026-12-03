# Contributing to Route Resilience

Thanks for considering a contribution. This is a frontend demo, so the most useful work is usually
in correctness, accessibility, documentation, and the mock-data contracts — not new infrastructure.

## Code of conduct

By participating you agree to uphold the [Code of Conduct](CODE_OF_CONDUCT.md).

## Reporting bugs and suggesting changes

- Search existing issues first.
- For a bug, include steps to reproduce, the route (`/`, `/extraction`, …), and the browser.
- For a change, explain the problem it solves before proposing an implementation.

## Pull requests

1. Branch from `main` using a conventional prefix: `feat/`, `fix/`, `docs/`, or `refactor/`.
2. Keep changes scoped. Do not add a framework or service unless the feature actually needs it.
3. Run the full check suite:

   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```

4. Format with `npm run format` (or verify with `npm run format:check`).
5. Commit using [Conventional Commits](https://www.conventionalcommits.org/), e.g.
   `fix(api): reject malformed intensity`.
6. Open the pull request against `main` and describe the behaviour before and after.

## Coding style

- TypeScript strict; no `any`.
- Read network data from `src/lib/network.ts`; do not duplicate node or edge fixtures.
- Mount maps only through `MapContainer` (`ssr: false`).
- Reuse the classes in `src/app/globals.css`; the visual language is flat, 1px borders, one blue
  accent, radii ≤ 8px.
- Validate new API input with a Zod schema and `parseJsonBody`.
- Keep docs accurate. If a feature is mock-only, say so.

# Deployment

The app is a standard Next.js 15 project with no environment variables, database, or external
services. Any host that can run `next build` and `next start` works.

## Build and run

```bash
npm ci
npm run build
npm start
```

`npm start` serves the production build on port 3000 by default. Override with `PORT`:

```bash
PORT=8080 npm start
```

## Vercel

1. Import the repository and select the **Next.js** preset.
2. Leave build and output settings at their defaults (`next build`).
3. Deploy. The route handlers under `src/app/api/*` run as serverless functions.

No environment variables need to be configured.

## Node host (VPS, container platform, PaaS)

- Use Node.js 20 or newer.
- Run `npm ci && npm run build`, then `npm start`.
- Ensure the process listens on the port provided by the platform.
- The app is stateless; no persistent volume is required.

## Containerisation

No `Dockerfile` or `docker-compose.yml` is included in this repository. Earlier documentation
showed an example Dockerfile, but it was never part of the project and was not validated. If you
need a container, add a multi-stage Node 20 image that runs `npm ci`, `npm run build`, and
`npm start`; do not copy the old example verbatim.

## Health checks

There is no dedicated health endpoint. `GET /` returning `200` is sufficient. The mock API routes
respond without any dependency checks, so they cannot report backend health.

## Security headers

`next.config.ts` sets:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`
- `poweredByHeader: false`

There is no Content-Security-Policy yet; adding one requires accounting for Next.js inline scripts
and the Leaflet tile origins.

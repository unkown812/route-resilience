# Security Policy

## Supported versions

This is a demo project; only the current `main` branch is maintained.

## Reporting a vulnerability

Do not open a public issue for security problems. Use GitHub's private vulnerability reporting:
open the repository's **Security** tab and choose **Report a vulnerability**. If that channel is
unavailable, contact the maintainer through their GitHub profile.

Please include reproduction steps and the affected route or component. Reports are acknowledged as
soon as possible; there is no formal SLA.

## Scope and known posture

- The app has no authentication, database, or file storage, and stores no user data.
- The API routes are mock handlers. They validate request bodies with Zod but perform no privileged
  work.
- No secrets, tokens, or credentials are committed. There are no environment variables in use.
- Security headers (`nosniff`, `DENY` framing, referrer policy, permissions policy) are set in
  `next.config.ts`. A Content-Security-Policy is not yet configured.
- Dependencies should be reviewed with `npm audit`; advisories in build-time tooling are tracked but
  may not have a non-breaking upgrade available.

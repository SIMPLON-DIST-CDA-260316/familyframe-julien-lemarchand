# COOKIE_SECURE: the session cookie's Secure flag gets its own variable

Date: 2026-12-29. Context: brief 2 (Docker), branch `fix/brief1-docker`.

## Problem

`secure: config.isProduction` tied the session cookie's `Secure` flag to `NODE_ENV=production`. The production API image now sets `NODE_ENV=production`, but the production Compose serves the app over plain HTTP (no reverse proxy in front). A `Secure` cookie only comes back over HTTPS: logging in from a phone on the LAN (the final demo) would fail with no message. Chrome and Firefox tolerate `http://localhost`, Safari does not.

## Options considered

- **HTTPS reverse proxy (Caddy or nginx) in front of the client.** Real-production answer, also fixes Wake Lock and replaces `vite preview`. Rejected for now: out of the brief's scope (Dockerfile and Compose exploration, not proxies).
- **Drop `NODE_ENV=production` from the image.** Rejected: hides a security decision inside a mode switch.
- **`COOKIE_SECURE` variable, separate from `NODE_ENV`.** Chosen.

## Decision

- `config.isCookieSecure` reads `COOKIE_SECURE`: `true` or `false`, **default `true`**. Forgetting the variable keeps the cookie protected; turning it off must be explicit. Any other value stops the start (same rule as `LOG_LEVEL`).
- `config.isProduction` is removed: the cookie was its only reader. `NODE_ENV=production` still blocks the seeds, which read it themselves.
- `compose.yaml` sets `COOKIE_SECURE=false` explicitly, with the reason next to it; `server/.env.example` sets `false` for local dev.
- `ARCHITECTURE.md` states it plainly: the variable is good practice (one explicit setting per decision, as with Django's or Flask's `SESSION_COOKIE_SECURE`), the `false` value is a LAN-only workaround, since the session token then travels in clear.

## AI usage

Problem spotted by Claude while reviewing the branch, confirmed with a web search (browser behaviour on `localhost`, Express behind proxies). Julien chose the scope (no proxy) and the variable.

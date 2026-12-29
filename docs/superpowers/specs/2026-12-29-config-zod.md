# Server config validated with Zod

Date: 2026-12-29. Follows [2026-12-29-cookie-secure.md](2026-12-29-cookie-secure.md).

## Decision

`server/src/config.ts` validates `process.env` with a Zod schema instead of hand-written helpers (`required`, then `booleanOrDefault` for `COOKIE_SECURE`). Julien approved the new dependency (`zod` 4, server only).

- **Why:** one schema for every variable, and every invalid variable reported at once. It also closes a gap: `Number(process.env.PORT)` accepted `PORT=abc` as `NaN`; `CLIENT_ORIGIN` is now checked as a URL.
- **Booleans:** `z.stringbool({ truthy: ['true'], falsy: ['false'] })` keeps the strict rule of the previous helper. `z.coerce.boolean()` is the trap to avoid: any non-empty string, `"false"` included, becomes `true`.
- **Secrets:** checked for presence only; `z.prettifyError` reports the variable name and the rule, never the value.
- **Unchanged:** the `config` object keeps its shape, so no caller changes. `LOG_LEVEL` and `LOG_FORMAT` stay in `lib/logger.ts`: the tests import the logger without the secrets, and a shared schema would make them provide all of it.

## AI usage

Julien asked whether Zod could replace the helper; Claude laid out the trade-off (one variable vs. the whole config, deadline) and Julien chose to switch. Zod's API was checked in the installed type definitions (`$ZodStringBoolParams`, `prettifyError`), the docs server being unavailable.

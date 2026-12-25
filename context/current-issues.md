# Current Issues

No open issues.

## Resolved

### pg SSL mode warning on `npm run dev` — RESOLVED (12/25/2026)

The `SECURITY WARNING: The SSL modes 'prefer', 'require', and 'verify-ca'...`
console warning that appeared right after `npm run dev` was caused by
`sslmode=require` in `DATABASE_URL`. `pg-connection-string` v2 emits a one-time
process warning for the deprecated `require` alias, and Next.js dev surfaced it
in the overlay as a "Console Error" attributed to `EditorLayout`.

Fix applied: `sslmode=require` → `sslmode=verify-full` in `.env` and
`.env.local`. Behavior unchanged (pg v8 already treated `require` as
`verify-full`); verified with zero warnings and a successful live `SELECT 1`.
The dev server must be restarted for the change to take effect.

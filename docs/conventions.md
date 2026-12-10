# Project conventions

## Folder layout

```
src/
  app/              # Next.js routes (shop, account, admin, api)
  features/         # Domain UI + actions + repositories per feature
  lib/              # Shared infra (db, auth, commerce, money)
  components/       # Shared UI (shadcn)
prisma/             # Schema, migrations, seed
scripts/            # CLI smoke tests
docs/               # Architecture notes
```

## Layering

- **Pages** (`app/`) — thin: load data, compose feature components.
- **Features** — `components/`, `actions.ts` (server), `repositories/` (Prisma).
- **lib/commerce** — cross-cutting catalog/pricing/publish rules.
- No Prisma in client components.

## REST (`app/api`)

| Route | Method | Auth | Body |
|-------|--------|------|------|
| `/api/health` | GET | — | — |
| `/api/store/products` | GET | — | Query: `handle`, `region_id`, `country`, `limit`, `offset` |
| `/api/admin/products` | POST | Admin session | `publishProductSchema` **or** legacy `medusaCreateProductSchema` |

Responses: JSON `{ products, count, region_id }` (store) or `{ product }` / `{ error, details? }` with proper HTTP status (401, 400, 201).

Store reads use **snake_case** Medusa-style fields in JSON; internal DB/types stay camelCase.

## Admin vs API

- Primary admin flow: **Server Actions** in `features/admin/actions/*`.
- REST admin create: integrations/tests only; prefer `publishProduct` payload.

## Commands

- `npm run dev` — stop before `npm run db:generate` on Windows (EPERM on query engine).
- `npm run test:options` / `test:commerce` after catalog changes.
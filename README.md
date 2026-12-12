# Prasiddhi Collections (Next.js)

## Database (PostgreSQL `ecom`)

1. Copy env and fill in values (see **`.env.example`** for dev + deploy keys):

```bash
cp .env.example .env
```

2. Apply migrations and seed:

```bash
npm run db:migrate
npm run db:seed
```

3. Optional: Prisma Studio — `npm run db:studio`

After seed:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@prasiddhi.local` | `Admin123!` |
| Customer (demo) | see seed / `MOCK_CUSTOMERS` | `Customer123!` |

## Auth & security

- **Session cookie** `ecom_session` (httpOnly) — not JWT.
- **CSRF** `ecom_csrf` cookie + hidden `csrf` field on mutations (login, cart, checkout, admin).
- Guest cart: `ecom_guest_cart` until login merges into DB cart.

## Routes

| Access | Paths |
|--------|--------|
| Public | `/`, `/products`, `/products/*`, `/cart`, `/login`, `/register`, `/api/health`, `/api/store/products` |
| Signed-in | `/account`, `/checkout` |
| Admin (`ADMIN` role) | `/admin/*` |

Middleware redirects unauthenticated users from `/account`, `/checkout`, and `/admin`. Admin layout also checks `role === ADMIN`.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Next.js dev server |
| `npm run db:generate` | Regenerate Prisma Client |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Seed users, catalog, orders |
| `npm run db:studio` | Browse data |

Storefront: `src/features/products/repositories/`. Admin: `src/features/admin/repositories/` + server actions in `src/features/admin/actions/`.

## Product module (Medusa-compatible)

Catalog, variants, and pricing follow **Medusa v2-style** shapes without running Medusa:

- **Per-product options** (`ProductOption.productId`) + variant ↔ option value pivot
- **PriceSet / Price / PriceRule** + **Region** (`NEXT_PUBLIC_DEFAULT_REGION`)
- **Calculated price** per variant for a `region_id` (see `src/lib/commerce/pricing-service.ts`)

**Store API**

- `GET /api/store/products?region_id=&limit=&offset=` — product list with `variants[].calculated_price`
- `GET /api/store/products?handle=test-ring&region_id=` — single product with nested options

**Admin API** (session + `ADMIN` role)

- `POST /api/admin/products` — body matches Medusa create payload (`options`, `variants[].prices[]` with optional `region_id`)

**Docs & tests**

- Gap analysis: `docs/product-medusa-alignment.md`
- After seed: `node scripts/test-commerce-pricing.mjs`
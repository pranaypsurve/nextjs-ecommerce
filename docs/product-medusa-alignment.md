# Product module — Medusa v2 alignment

## Gap table (Phase 0 — current vs target)

| Area | Before | Now |
|------|--------|-----|
| Option labels | Hardcoded size/color types & columns | Any `ProductOption.label`; values per product |
| Admin create | Global checkbox matrix only | Wizard: pick/create options → cartesian matrix → regional prices |
| Variant identity | `size`/`color` strings | `ProductVariantOptionValue` pivot (+ legacy cart fields synced) |
| Option order | Label sort | `ProductOptionAssignment.rank` |
| Pricing | INR/USD only on form | `PriceSet` + `Price` + `PriceRule(region_id)`; grid columns from `Region` |
| Variant attrs | None | Optional `weight`, `width`, `height`, `length`, `hs_code`, `origin_country` |
| Publish API | `createProduct` JSON | `publishProduct` with `enable_variants`, mixed global/new options |
| PDP | Size/color selector | `OptionVariantSelector` per product option groups; invalid combo message |
| Cart/orders | `variantId` | Unchanged (`variantId`) |

## Entities

- `ProductOption` — global (`productId` null) or product-owned
- `ProductOptionAssignment` — which options a product uses + `rank`
- `ProductVariant` + `ProductVariantOptionValue` — sellable SKU ↔ option values
- `PriceSet` / `Price` / `PriceRule` / `Region` / `RegionCountry`
- Legacy: `VariantPrice`, `Product.priceCents` (catalog “from” cache)

## Price precedence (`pricing-service.ts`)

1. PriceSet price with `PriceRule` `region_id` = context region  
2. PriceSet price matching region currency, no rules  
3. Legacy `VariantPrice`  
4. Legacy `Product.priceCents` (store currency only)

## Key paths

| Layer | Path |
|-------|------|
| Publish workflow | `src/lib/commerce/publish-product.ts` |
| Admin wizard | `src/features/admin/components/admin-create-product-wizard.tsx` |
| Option matrix | `src/features/admin/lib/product-options-matrix.ts` |
| Cartesian / signature | `src/features/admin/lib/parse-variant-options.ts` |
| Store API | `GET /api/store/products` |
| Admin API | `POST /api/admin/products` (`publishProductSchema`) |
| PDP | `option-variant-selector.tsx` |

## Seeds & tests

- **Sample products:** `sample-band` (2 options, 4 SKUs), `sample-wrap` (1 option, 2 SKUs) via `seed-samples.ts`
- `npm run test:options` — cartesian, `comboSignature` merge, resolution  
- `npm run test:commerce` — regional calculated price smoke test

## Reference publish payload

See `publishProductSchema` in `src/lib/commerce/types.ts` and admin wizard hidden `publishPayload` field.
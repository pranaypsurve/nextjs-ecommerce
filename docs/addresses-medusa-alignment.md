# Addresses (Medusa alignment)

## Medusa mental model

| Medusa | This app |
|--------|----------|
| `customer.addresses[]` (address book) | `UserAddress` rows on `User` |
| Cart `shipping_address` (working copy) | Checkout form (not persisted on `Cart` yet) |
| Order `shipping_address` snapshot | `OrderAddress` 1:1 with `Order` |
| Guest cart + email | Guest `Cart` cookie + checkout email; `Order.userId` null |

**Rules**

1. **Address book** — only for logged-in customers (`UserAddress`).
2. **Checkout** — always produces an **order snapshot** (`OrderAddress`), whether guest or logged in.
3. **Guests** — never write to `UserAddress`; snapshot + email on the order only.
4. **Logged in** — can select a saved address (`savedAddressId`) or enter a new one; optional **Save to address book** on new addresses only.
5. **Defaults** — first saved address becomes default shipping/billing; optional checkbox to set default when saving.

## Guest vs signed-in checkout

| | Guest | Logged in |
|---|--------|-----------|
| `Order.userId` | `null` | user id |
| Address book | — | read / optional write |
| After place order | `/checkout/complete?order=…` | `/account/orders/{id}` |
| View history | email receipt only (no account list) | `/account/orders` |

## Apply migration

```bash
npx prisma migrate deploy
# or locally: npx prisma migrate dev
npx prisma generate
```
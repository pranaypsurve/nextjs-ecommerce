# Prasiddhi Collections design system & UX/SEO brief

Brand: **Prasiddhi Collections** — women’s clothing (kurtis, sarees, suits, dresses, co-ords), INR, India-first.
Direction: **calm editorial commerce** — warm ivory canvas, charcoal ink, champagne-gold accent, generous whitespace, image-led.

## 1. Benchmarks and what we borrow

| Site | Borrow | Avoid |
|------|--------|-------|
| **Shopify Dawn / Horizon themes** | Sticky header, predictable PDP, quick-add only for single-variant products, collection filters as URL params | Heavy app-injected popups |
| **Allbirds** | Calm hero with one message, product-first grid, sustainability/trust blocks that are factual | Long scrolling brand storytelling above products |
| **Gymshark** | Fast filtering/sorting, sticky add-to-cart on mobile PDP, strong badge hierarchy (New/Sale) | Dense promo banners stacked on each other |
| **Glossier** | Whitespace, soft palette, large type, minimal chrome | Low-contrast gray text on tinted backgrounds |
| **Nike** | Large imagery, concise nav, clear price + discount treatment | Auto-playing video that blocks LCP |
| **Zara** | Image-first cards with almost no chrome, 4:5 imagery | Hidden prices, hard-to-find search |
| **ASOS** | Faceted filters, result count, active-filter chips, "load more" clarity | Infinite scroll without URL state (bad for SEO and back button) |
| **Myntra / Nykaa (India)** | Price + % off, trust badges (returns, authenticity), COD/UPI messaging, discount-led merchandising | Overloaded cards (ratings + 5 badges + offers) |
| **Amazon** | Delivery promise near the CTA, review/rating slot, related products, one-click mental model | Dark patterns, cluttered layouts |
| **Etsy** | Seller/product storytelling in details, "you may also like" | Inconsistent image ratios |
| **Apple** | Hierarchy via type scale, one primary CTA per view | Over-animated scroll |

### Principles distilled

1. **One primary action per screen** (Shop / Add to bag / Place order).
2. **Image first, text second**; consistent 4:5 product ratio; reserve space (no layout shift).
3. **Price clarity**: current price prominent, compare-at struck through, "% off" badge, "inclusive of taxes".
4. **Trust at decision points**: delivery, returns, secure checkout near CTAs — not in a giant footer only.
5. **Faceted browsing lives in the URL** (shareable, back-button safe, crawlable where valuable).
6. **Checkout is distraction-free**: minimal header, no nav, no footer upsell, sticky order summary.
7. **Mobile first**: thumb-reach CTAs (sticky add-to-bag), 44px touch targets, sheet-based filters.
8. **Accessible by default**: visible focus, contrast >= 4.5:1, `aria-*` on controls, reduced-motion safe.
9. **Admin = operational clarity**: surface what needs action (low stock, open orders), not vanity charts.

## 2. Design tokens

- **Colors** (60/30/10): ivory `--background`, sand `--secondary`, charcoal `--primary`, gold `--accent`, `--sale` red, `--success` green. Gold is for accents/links/rating — never body text on ivory (contrast).
- **Type**: `Geist` for UI/body; `Playfair Display` (`font-display`) for hero + section headings only.
- **Radius**: `0.5rem` base; cards `rounded-xl`; pills for chips/badges.
- **Spacing**: store container `max-w-7xl`, section rhythm `py-12 sm:py-16 lg:py-20`.
- **Motion**: 150-300ms ease-out, hover scale <= 1.03, no motion required to use the UI.

## 3. Information architecture (storefront)

```
/                         Home
/products                 All products (filter/sort/search)
/category/[slug]          Category landing (indexable, unique title/description)
/products/[slug]          Product detail
/cart                     Full cart (noindex)
/checkout, /checkout/complete   (noindex)
/policies, /policies/[slug]     Public legal/trust pages (indexable)
/faq                      Public FAQ (FAQPage JSON-LD)
/login, /register         (noindex)
/account/**               (noindex, auth)
/admin/**                 (noindex, ADMIN)
```

## 4. Page designs

### Global chrome
- **Announcement bar**: single rotating-free message (delivery threshold + CTA). Dismiss not required.
- **Header** (sticky): logo · category nav (from DB) · search (inline expanding panel, `GET /products?q=`) · account menu · bag with count. Mobile: hamburger sheet with categories + account.
- **Checkout mode**: logo + "Secure checkout" + back-to-bag link only.
- **Footer**: brand blurb, Shop (categories, new, sale), Help (shipping, returns, FAQ, policies), Account, trust strip.

### Home
1. Hero — split layout: headline, 1 CTA pair, 3-image collage from live products.
2. Trust strip — delivery, returns, secure payments.
3. Shop by category — image tiles (first product image per category).
4. New arrivals — 4-up grid + "View all".
5. Editorial value-props — 3 factual cards.
6. (Optional later) reviews/UGC, newsletter — needs backend, not faked.

### Catalog / category
- H1 + short intro (category-specific), result count, sort dropdown, filter drawer on mobile / sidebar on desktop.
- Filters: category, price range, in-stock, on-sale. Active-filter chips with clear-all.
- Paginated (12/page) with real links, `rel` handled via canonical per page.
- Empty state with next steps; search with no results suggests categories.

### Product card
- 4:5 image, secondary image on hover (if any), badge (Sale -% / New / Sold out), name, category, price, swatches (max 4 + count).
- **Quick add only when exactly one variant**; otherwise "Choose options" → PDP.

### Product detail
- Breadcrumb (Home › Category › Product) with JSON-LD.
- Gallery: thumbnails + large image; mobile swipe (scroll-snap).
- Buy box (sticky on desktop): title, price block, stock signal, option selector, quantity, **Add to bag**, trust list, accordions (Details, Shipping & returns).
- Mobile sticky add-to-bag bar when main CTA scrolls out of view.
- Related products (same category).
- JSON-LD: `Product` + `Offer`/`AggregateOffer`, `BreadcrumbList`.

### Cart (drawer + page)
- Free-shipping progress bar, line items with variant label, qty stepper, remove, subtotal/shipping/total, CTA to checkout, continue shopping.

### Checkout
- Minimal header, 2-col (form | sticky summary with items), clear sections (Contact, Delivery), single primary button, trust note.

### Auth
- Focused card, brand mark, clear errors, link to alternate flow, no header/footer noise.

### Account
- Left nav (profile, orders, policies), cards with clear hierarchy; order status timeline.

### Admin
- **Dashboard**: revenue, orders (open/7d), AOV, customers; **needs attention** (low/out-of-stock, pending orders); recent orders; quick actions.
- **Orders**: status tabs with counts + search by order number/email.
- Consistent page frame, sidebar with store link, role-gated (RBAC).

## 5. SEO

### Keep (do)
- Unique `<title>` + meta description per page (template: `%s · Prasiddhi Collections`).
- `metadataBase`, canonical URLs, Open Graph + Twitter cards (product image).
- Structured data: `Organization`, `WebSite` + SearchAction, `Product`+`Offer`, `BreadcrumbList`, `FAQPage`.
- `sitemap.xml` (home, categories, products, policies, FAQ) + `robots.txt`.
- Server-rendered content (products, prices, headings) — no client-only critical content.
- Semantic HTML: one `h1`, ordered headings, `nav`/`main`/`footer`, descriptive link text, image `alt`.
- Clean URLs: `/category/[slug]`, `/products/[slug]`.
- Performance: `next/image` with `sizes`, `priority` only for LCP image, font swap, minimal client JS on content pages.
- Public policy/FAQ pages (trust + long-tail).

### Don't
- Index cart, checkout, account, admin, auth, API, or forbidden pages (`noindex` + robots disallow).
- Index internal search results, sort orders, or filter combos (canonical to base + `noindex`).
- Duplicate content: legacy `/products?category=` redirects (301) to `/category/[slug]`.
- Hide product info behind JS-only tabs (use `<details>` so content is in the DOM).
- Keyword stuffing, fake ratings/reviews in JSON-LD, or fake scarcity.
- Infinite scroll without crawlable pagination links.

### Not yet (needs data/backend)
- Real reviews and `AggregateRating` (do not emit without real data).
- Per-product SEO fields in admin (meta title/description) — recommended next schema change.
- Hreflang / multi-region.

/**
 * Smoke tests: Medusa create product + calculated price by region.
 * Run after migrate + seed: node scripts/test-commerce-pricing.mjs
 */
import { PrismaClient } from "@prisma/client";

const INDIA = "a0000000-0000-4000-8000-000000000001";
const US = "a0000000-0000-4000-8000-000000000002";

const prisma = new PrismaClient();

function assert(cond, msg) {
  if (!cond) {
    throw new Error(msg);
  }
}

async function pickWinning(prices, regionId, currency) {
  const inCur = prices.filter((p) => p.currencyCode === currency);
  const regional = inCur.filter((p) =>
    p.rules.some((r) => r.attribute === "region_id" && r.value === regionId),
  );
  const pool = regional.length ? regional : inCur.filter((p) => p.rules.length === 0);
  assert(pool.length > 0, "no price for context");
  return pool.reduce((a, b) => (Number(a.amount) <= Number(b.amount) ? a : b));
}

async function getCalculated(variantId, regionId) {
  const region = await prisma.region.findUnique({ where: { id: regionId } });
  const link = await prisma.productVariantPriceSet.findUnique({
    where: { variantId },
    include: {
      priceSet: { include: { prices: { include: { rules: true } } } },
    },
  });
  assert(link, "missing price set");
  const won = await pickWinning(
    link.priceSet.prices,
    regionId,
    region.currencyCode,
  );
  return Number(won.amount);
}

async function main() {
  const ring = await prisma.product.findUnique({
    where: { slug: "sample-band" },
    include: { variants: true, ownedOptions: { include: { values: true } } },
  });
  assert(ring, "sample-band missing — run npm run db:seed");
  assert(ring.ownedOptions.length >= 2, "expected per-product options");
  assert(ring.variants.length === 4, "expected 4 variants");

  const v6g = ring.variants.find((v) => v.sku === "BAND-6-ROSE");
  assert(v6g, "BAND-6-ROSE missing");

  const inr = await getCalculated(v6g.id, INDIA);
  const usd = await getCalculated(v6g.id, US);
  assert(inr === 1499, `India price expected 1499 got ${inr}`);
  assert(usd === 18, `US price expected 18 got ${usd}`);

  console.log("commerce pricing smoke tests passed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
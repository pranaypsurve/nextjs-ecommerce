import { prisma } from "@/lib/db/prisma";
import { STORE_CURRENCY } from "@/lib/money/constants";

const INDIA_REGION_ID = "a0000000-0000-4000-8000-000000000001";
const US_REGION_ID = "a0000000-0000-4000-8000-000000000002";

export const REGION_IDS = {
  india: INDIA_REGION_ID,
  us: US_REGION_ID,
} as const;

export async function listRegions() {
  return prisma.region.findMany({
    include: { countries: true },
    orderBy: { name: "asc" },
  });
}

export async function getRegionById(regionId: string) {
  return prisma.region.findUnique({
    where: { id: regionId },
    include: { countries: true },
  });
}

export async function resolveRegionId(input: {
  regionId?: string | null;
  countryIso2?: string | null;
}): Promise<string> {
  if (input.regionId) {
    return input.regionId;
  }
  const envDefault =
    process.env.NEXT_PUBLIC_DEFAULT_REGION ??
    process.env.DEFAULT_REGION ??
    REGION_IDS.india;

  if (input.countryIso2) {
    const iso = input.countryIso2.toLowerCase();
    const link = await prisma.regionCountry.findFirst({
      where: { iso2: iso },
      select: { regionId: true },
    });
    if (link) {
      return link.regionId;
    }
  }

  const exists = await prisma.region.findUnique({
    where: { id: envDefault },
    select: { id: true },
  });
  if (exists) {
    return exists.id;
  }

  const fallback = await prisma.region.findFirst({
    where: { currencyCode: STORE_CURRENCY },
    select: { id: true },
  });
  if (fallback) {
    return fallback.id;
  }

  throw new Error("NO_REGION_CONFIGURED");
}
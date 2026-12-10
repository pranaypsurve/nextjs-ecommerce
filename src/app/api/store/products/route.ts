import { NextResponse } from "next/server";

import { listStoreProducts } from "@/features/products/repositories/store-products";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const regionId = searchParams.get("region_id");
  const country = searchParams.get("country");
  const handle = searchParams.get("handle");
  const limit = searchParams.get("limit");
  const offset = searchParams.get("offset");

  try {
    const payload = await listStoreProducts({
      regionId,
      country,
      handle,
      limit: limit ? Number(limit) : undefined,
      offset: offset ? Number(offset) : undefined,
    });
    return NextResponse.json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : "STORE_PRODUCTS_ERROR";
    const status = message === "NO_REGION_CONFIGURED" ? 503 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
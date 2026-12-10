import { NextResponse } from "next/server";

import { createProduct } from "@/lib/commerce/product-service";
import { publishProduct } from "@/lib/commerce/publish-product";
import {
  medusaCreateProductSchema,
  publishProductSchema,
} from "@/lib/commerce/types";
import { requireAdmin } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const publish = publishProductSchema.safeParse(body);
  if (publish.success) {
    try {
      const product = await publishProduct(publish.data);
      return NextResponse.json(
        {
          product: { id: product.id, handle: product.slug, title: product.name },
        },
        { status: 201 },
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "CREATE_FAILED";
      return NextResponse.json({ error: message }, { status: 400 });
    }
  }

  const legacy = medusaCreateProductSchema.safeParse(body);
  if (!legacy.success) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", details: legacy.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const product = await createProduct(legacy.data);
    return NextResponse.json(
      { product: { id: product.id, handle: product.slug, title: product.name } },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "CREATE_FAILED";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
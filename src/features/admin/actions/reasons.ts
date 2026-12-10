"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { assertCsrfToken } from "@/lib/csrf";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { parseReasonIdParam } from "@/lib/validation/ids";

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

function parseReasonFields(formData: FormData) {
  const label = formData.get("label")?.toString().trim();
  const valueInput = formData.get("value")?.toString().trim();
  const description =
    formData.get("description")?.toString().trim() || null;
  if (!label) {
    return null;
  }
  const value = valueInput ? slugify(valueInput) : slugify(label);
  if (!value) {
    return null;
  }
  return { label, value, description };
}

export async function createReturnReasonAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const fields = parseReasonFields(formData);
  if (!fields) {
    return;
  }
  await prisma.returnReason.create({ data: fields });
  revalidatePath("/admin/settings/return-reasons");
}

export async function updateReturnReasonAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const idRaw = formData.get("id")?.toString();
  const fields = parseReasonFields(formData);
  if (!idRaw || !fields) {
    return;
  }
  const id = parseReasonIdParam(idRaw);
  await prisma.returnReason.update({
    where: { id },
    data: fields,
  });
  revalidatePath("/admin/settings/return-reasons");
  redirect("/admin/settings/return-reasons");
}

export async function deleteReturnReasonAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const idRaw = formData.get("id")?.toString();
  if (!idRaw) {
    return;
  }
  const id = parseReasonIdParam(idRaw);
  await prisma.returnReason.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  revalidatePath("/admin/settings/return-reasons");
}

export async function createRefundReasonAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const fields = parseReasonFields(formData);
  if (!fields) {
    return;
  }
  await prisma.refundReason.create({ data: fields });
  revalidatePath("/admin/settings/refund-reasons");
}

export async function updateRefundReasonAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const idRaw = formData.get("id")?.toString();
  const fields = parseReasonFields(formData);
  if (!idRaw || !fields) {
    return;
  }
  const id = parseReasonIdParam(idRaw);
  await prisma.refundReason.update({
    where: { id },
    data: fields,
  });
  revalidatePath("/admin/settings/refund-reasons");
  redirect("/admin/settings/refund-reasons");
}

export async function deleteRefundReasonAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());
  const idRaw = formData.get("id")?.toString();
  if (!idRaw) {
    return;
  }
  const id = parseReasonIdParam(idRaw);
  await prisma.refundReason.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  revalidatePath("/admin/settings/refund-reasons");
}
"use server";

import { revalidatePath } from "next/cache";

import { assertCsrfToken } from "@/lib/csrf";
import { hashPassword } from "@/lib/auth/password";
import { requireAdmin } from "@/lib/auth/session";
import { splitFullName } from "@/lib/auth/user-display";
import { prisma } from "@/lib/db/prisma";

export async function createAdminUserAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await assertCsrfToken(formData.get("csrf")?.toString());

  const email = formData.get("email")?.toString().trim().toLowerCase();
  const nameRaw = formData.get("name")?.toString().trim() ?? "";
  const password = formData.get("password")?.toString() ?? "";
  const role = formData.get("role")?.toString();

  if (!email || password.length < 8) {
    return;
  }

  const resolvedRole = role === "ADMIN" ? "ADMIN" : "CUSTOMER";
  const passwordHash = await hashPassword(password);
  const { firstName, lastName } = splitFullName(nameRaw);

  await prisma.user.create({
    data: {
      email,
      firstName: firstName || null,
      lastName: lastName || null,
      passwordHash,
      role: resolvedRole,
    },
  });

  revalidatePath("/admin/settings/users");
}
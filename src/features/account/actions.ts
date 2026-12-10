"use server";

import { revalidatePath } from "next/cache";

import {
  changePasswordSchema,
  updateProfileSchema,
} from "@/features/account/schemas";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { requireUser } from "@/lib/auth/session";
import { assertCsrfToken } from "@/lib/csrf";
import { prisma } from "@/lib/db/prisma";

export type AccountActionState = {
  error?: string;
  success?: string;
};

export async function updateProfileAction(
  _prev: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  try {
    await assertCsrfToken(formData.get("csrf")?.toString());
    const user = await requireUser();

    const phoneRaw = formData.get("phone")?.toString().trim() ?? "";
    const parsed = updateProfileSchema.safeParse({
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      phone: phoneRaw || undefined,
    });
    if (!parsed.success) {
      return {
        error: parsed.error.issues[0]?.message ?? "Invalid profile details",
      };
    }

    await prisma.user.update({
      where: { id: user.id, deletedAt: null },
      data: {
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        phone: parsed.data.phone?.replace(/\s/g, "") || null,
      },
    });

    revalidatePath("/account/profile");
    return { success: "Profile updated" };
  } catch {
    return { error: "Unable to update profile" };
  }
}

export async function changePasswordAction(
  _prev: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  try {
    await assertCsrfToken(formData.get("csrf")?.toString());
    const sessionUser = await requireUser();

    const parsed = changePasswordSchema.safeParse({
      currentPassword: formData.get("currentPassword"),
      newPassword: formData.get("newPassword"),
      confirmPassword: formData.get("confirmPassword"),
    });
    if (!parsed.success) {
      return {
        error: parsed.error.issues[0]?.message ?? "Invalid password details",
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: sessionUser.id, deletedAt: null },
    });
    if (!user?.passwordHash) {
      return { error: "Password sign-in is not set up for this account" };
    }

    const valid = await verifyPassword(
      parsed.data.currentPassword,
      user.passwordHash,
    );
    if (!valid) {
      return { error: "Current password is incorrect" };
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    revalidatePath("/account/profile");
    return { success: "Password updated" };
  } catch {
    return { error: "Unable to change password" };
  }
}
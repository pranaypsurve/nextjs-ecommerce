"use server";

import { isRedirectError } from "next/dist/client/components/redirect-error";
import { redirect } from "next/navigation";

import { loginSchema, registerSchema } from "@/features/auth/schemas";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { resolveAuthenticatedRedirect } from "@/lib/auth/rbac";
import {
  createSession,
  destroySession,
  getCurrentUser,
} from "@/lib/auth/session";
import { assertCsrfToken } from "@/lib/csrf";
import { prisma } from "@/lib/db/prisma";
import {
  checkServerRateLimit,
  rateLimitErrorMessage,
} from "@/lib/rate-limit/enforce";

export type AuthActionState = {
  error?: string;
};

export async function loginAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  try {
    const existing = await getCurrentUser();
    if (existing) {
      const callbackUrl = formData.get("callbackUrl")?.toString();
      redirect(resolveAuthenticatedRedirect(existing, callbackUrl));
    }

    const loginLimit = await checkServerRateLimit("auth:login", {
      limit: 12,
      windowMs: 15 * 60_000,
    });
    if (!loginLimit.success) {
      return { error: rateLimitErrorMessage(loginLimit.retryAfterSeconds) };
    }

    await assertCsrfToken(formData.get("csrf")?.toString());

    const parsed = loginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Invalid credentials" };
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email, deletedAt: null },
    });

    if (!user?.passwordHash) {
      return { error: "Invalid email or password" };
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return { error: "Invalid email or password" };
    }

    await createSession(user.id);

    const sessionUser = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      role: user.role,
    };
    const callbackUrl = formData.get("callbackUrl")?.toString();
    redirect(resolveAuthenticatedRedirect(sessionUser, callbackUrl));
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    return { error: "Unable to sign in" };
  }
}

export async function registerAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  try {
    const signedIn = await getCurrentUser();
    if (signedIn) {
      redirect(resolveAuthenticatedRedirect(signedIn, "/account"));
    }

    const registerLimit = await checkServerRateLimit("auth:register", {
      limit: 6,
      windowMs: 15 * 60_000,
    });
    if (!registerLimit.success) {
      return { error: rateLimitErrorMessage(registerLimit.retryAfterSeconds) };
    }

    await assertCsrfToken(formData.get("csrf")?.toString());

    const parsed = registerSchema.safeParse({
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    });

    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
    }

    const emailTaken = await prisma.user.findUnique({
      where: { email: parsed.data.email },
    });
    if (emailTaken) {
      return { error: "An account with this email already exists" };
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const user = await prisma.user.create({
      data: {
        email: parsed.data.email,
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        passwordHash,
        role: "CUSTOMER",
      },
    });

    await createSession(user.id);
    redirect("/account");
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    return { error: "Unable to create account" };
  }
}

export async function logoutAction(formData: FormData): Promise<void> {
  await assertCsrfToken(formData.get("csrf")?.toString());
  await destroySession();
  redirect("/");
}
import { redirect } from "next/navigation";

import {
  defaultHomeForRole,
  isGuestAuthPath,
  resolveAuthenticatedRedirect,
  roleAllowsPath,
} from "@/lib/auth/rbac";
import { getCurrentUser, type SessionUser } from "@/lib/auth/session";

/** Use in auth layouts/pages — send signed-in users away from login/register. */
export async function redirectAuthenticatedFromGuestAuth(
  callbackUrl?: string | null,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) {
    return;
  }
  const destination = callbackUrl
    ? resolveAuthenticatedRedirect(user, callbackUrl)
    : defaultHomeForRole(user.role);
  redirect(destination);
}

/** Use in protected layouts — requires valid session. */
export async function requireAuthenticatedUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/account");
  }
  return user;
}

/** Use in admin layout and admin-only server code. */
export async function requireAdminUser(): Promise<SessionUser> {
  const user = await requireAuthenticatedUser();
  if (!roleAllowsPath(user, "/admin")) {
    redirect("/forbidden");
  }
  return user;
}

export async function assertPathAllowedForUser(
  user: SessionUser,
  pathname: string,
): Promise<void> {
  if (!roleAllowsPath(user, pathname)) {
    redirect("/forbidden");
  }
}

export { isGuestAuthPath };
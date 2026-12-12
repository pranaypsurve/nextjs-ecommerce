import type { SessionUser } from "@/lib/auth/session";
import { safeCallbackUrl } from "@/lib/auth/safe-callback-url";

export type Role = SessionUser["role"];

export const ROLES = {
  CUSTOMER: "CUSTOMER",
  ADMIN: "ADMIN",
  SUPPORT: "SUPPORT",
} as const satisfies Record<string, Role>;

/** Route prefixes gated by role (longest-prefix wins in guards). */
export const ROUTE_ACCESS = {
  admin: { prefix: "/admin", roles: [ROLES.ADMIN, ROLES.SUPPORT] as const },
  account: { prefix: "/account", roles: [ROLES.CUSTOMER, ROLES.ADMIN] as const },
  guestAuth: { paths: ["/login", "/register"] as const },
} as const;

export function isAuthenticated(user: SessionUser | null): user is SessionUser {
  return user != null;
}

type RoleCarrier = { role: Role } | null;

export function hasRole(user: RoleCarrier, role: Role): boolean {
  return user?.role === role;
}

export function isAdmin(user: RoleCarrier): boolean {
  return hasRole(user, ROLES.ADMIN);
}

export function isSupportStaff(user: RoleCarrier): boolean {
  return hasRole(user, ROLES.ADMIN) || hasRole(user, ROLES.SUPPORT);
}

export function canAccessAdmin(user: SessionUser | null): boolean {
  return isSupportStaff(user);
}

export function canAccessAccount(user: SessionUser | null): boolean {
  return isAuthenticated(user);
}

export function roleAllowsPath(user: SessionUser, pathname: string): boolean {
  if (pathname.startsWith(ROUTE_ACCESS.admin.prefix)) {
    return canAccessAdmin(user);
  }
  if (pathname.startsWith(ROUTE_ACCESS.account.prefix)) {
    return canAccessAccount(user);
  }
  return true;
}

export function defaultHomeForRole(role: Role): string {
  return role === ROLES.ADMIN ? "/admin" : "/account";
}

/** Post-login / post-register redirect with RBAC on callback targets. */
export function resolveAuthenticatedRedirect(
  user: SessionUser,
  callbackUrl: string | null | undefined,
): string {
  const fallback = defaultHomeForRole(user.role);
  const target = safeCallbackUrl(callbackUrl, fallback);
  if (target.startsWith(ROUTE_ACCESS.admin.prefix) && !canAccessAdmin(user)) {
    return "/account";
  }
  return target;
}

export function isGuestAuthPath(pathname: string): boolean {
  return (
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/login/") ||
    pathname.startsWith("/register/")
  );
}
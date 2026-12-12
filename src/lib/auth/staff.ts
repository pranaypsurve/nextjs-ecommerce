import { isSupportStaff } from "@/lib/auth/rbac";
import { requireUser, type SessionUser } from "@/lib/auth/session";

export async function requireAdminOrSupport(): Promise<SessionUser> {
  const user = await requireUser();
  if (!isSupportStaff(user)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}
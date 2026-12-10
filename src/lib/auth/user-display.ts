export function splitFullName(full: string): {
  firstName: string;
  lastName: string;
} {
  const trimmed = full.trim();
  if (!trimmed) {
    return { firstName: "", lastName: "" };
  }
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) {
    return { firstName: parts[0]!, lastName: "" };
  }
  return {
    firstName: parts[0]!,
    lastName: parts.slice(1).join(" "),
  };
}

export function formatUserFullName(user: {
  firstName: string | null;
  lastName: string | null;
  email?: string;
}): string {
  const full = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  if (full) {
    return full;
  }
  if (user.email) {
    return user.email.split("@")[0] ?? "Customer";
  }
  return "Customer";
}

export function userInitials(user: {
  firstName: string | null;
  lastName: string | null;
  email: string;
}): string {
  const first = user.firstName?.trim();
  const last = user.lastName?.trim();
  if (first && last) {
    return `${first[0]}${last[0]}`.toUpperCase();
  }
  if (first) {
    return first.slice(0, 2).toUpperCase();
  }
  return user.email.slice(0, 2).toUpperCase();
}
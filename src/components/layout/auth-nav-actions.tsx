"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  LogOut,
  Package,
  UserRound,
} from "lucide-react";

import { useCsrfToken } from "@/components/csrf-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logoutAction } from "@/features/auth/actions";
import { isAdmin } from "@/lib/auth/rbac";
import type { SessionUser } from "@/lib/auth/session";
import { formatUserFullName, userInitials } from "@/lib/auth/user-display";

export type HeaderUser = Pick<
  SessionUser,
  "email" | "firstName" | "lastName" | "role"
>;

type AuthNavProps = {
  user: HeaderUser | null;
};

/** Desktop: guest → Sign in link; signed-in → account dropdown. */
export function AccountMenu({ user }: AuthNavProps) {
  const csrf = useCsrfToken();

  if (!user) {
    return (
      <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex">
        <Link href="/login">
          <UserRound className="size-4" aria-hidden />
          Sign in
        </Link>
      </Button>
    );
  }

  const name = formatUserFullName(user);

  return (
    <>
      <form id="header-logout-form" action={logoutAction} className="hidden">
        <input type="hidden" name="csrf" value={csrf} />
      </form>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="hidden md:inline-flex"
            aria-label="Account menu"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {userInitials({ ...user })}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="font-normal">
            <p className="truncate text-sm font-medium text-foreground">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {isAdmin(user) ? (
            <DropdownMenuItem asChild>
              <Link href="/admin">
                <LayoutDashboard className="size-4" aria-hidden />
                Admin dashboard
              </Link>
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem asChild>
            <Link href="/account/profile">
              <UserRound className="size-4" aria-hidden />
              Profile &amp; security
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/account/orders">
              <Package className="size-4" aria-hidden />
              My orders
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <button type="submit" form="header-logout-form" className="w-full">
              <LogOut className="size-4" aria-hidden />
              Sign out
            </button>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

/** Mobile sheet footer. */
export function MobileAccountSection({
  user,
  onNavigate,
}: AuthNavProps & { onNavigate?: () => void }) {
  const csrf = useCsrfToken();

  if (!user) {
    return (
      <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
        <Button asChild variant="outline" onClick={onNavigate}>
          <Link href="/login">Sign in</Link>
        </Button>
        <Button asChild onClick={onNavigate}>
          <Link href="/register">Create account</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-4 flex flex-col gap-1 border-t border-border pt-4">
      <p className="px-3 text-sm font-medium">{formatUserFullName(user)}</p>
      <p className="mb-2 px-3 text-xs text-muted-foreground">{user.email}</p>
      {isAdmin(user) ? (
        <Link
          href="/admin"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-secondary"
        >
          <LayoutDashboard className="size-4" aria-hidden />
          Admin dashboard
        </Link>
      ) : null}
      <Link
        href="/account/profile"
        onClick={onNavigate}
        className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-secondary"
      >
        <UserRound className="size-4" aria-hidden />
        My account
      </Link>
      <Link
        href="/account/orders"
        onClick={onNavigate}
        className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-secondary"
      >
        <Package className="size-4" aria-hidden />
        My orders
      </Link>
      <form action={logoutAction}>
        <input type="hidden" name="csrf" value={csrf} />
        <button
          type="submit"
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium hover:bg-secondary"
        >
          <LogOut className="size-4" aria-hidden />
          Sign out
        </button>
      </form>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";

import { useCsrfToken } from "@/components/csrf-provider";
import { logoutAction } from "@/features/auth/actions";
import { cn } from "@/lib/utils";

type MainNavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

const mainNav: MainNavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/settings/users", label: "Settings", icon: Settings },
];

const productSubNav = [
  { href: "/admin/products", label: "Products" },
  { href: "/admin/collections", label: "Collections" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/product-options", label: "Product options" },
] as const;

const settingsSubNav = [
  { href: "/admin/settings/users", label: "Users" },
  { href: "/admin/settings/return-reasons", label: "Return reasons" },
  { href: "/admin/settings/refund-reasons", label: "Refund reasons" },
] as const;

export type AdminSidebarUser = {
  name: string;
  email: string;
  initials: string;
};

export function AdminSidebar({ user }: { user?: AdminSidebarUser }) {
  const pathname = usePathname();
  const csrf = useCsrfToken();
  const isProductsSection =
    pathname === "/admin/products" ||
    pathname.startsWith("/admin/collections") ||
    pathname.startsWith("/admin/categories") ||
    pathname.startsWith("/admin/product-options");
  const isSettingsSection = pathname.startsWith("/admin/settings");

  return (
    <aside className="z-30 flex w-full shrink-0 flex-col border-b border-border bg-card md:h-full md:w-[17.5rem] md:min-h-0 md:border-b-0 md:border-r lg:w-60 xl:w-64">
      <div className="flex h-14 items-center gap-2 border-b border-border px-4 sm:h-16 sm:px-5">
        <Store className="size-5 shrink-0 text-accent" aria-hidden />
        <span className="min-w-0 flex-1 truncate font-semibold tracking-tight">
          Prasiddhi Admin
        </span>
        <Link
          href="/"
          className="shrink-0 text-xs text-muted-foreground transition-colors hover:text-foreground md:hidden"
        >
          Store
        </Link>
      </div>
      <nav
        className="flex min-h-0 flex-1 flex-row gap-1 overflow-x-auto p-2 md:flex-col md:overflow-x-hidden md:overflow-y-auto md:p-3"
        aria-label="Admin"
      >
        {mainNav.map(({ href, label, icon: Icon, exact }) => {
          const isProductsLink = href === "/admin/products";
          const isSettingsLink = href.startsWith("/admin/settings");
          const active = exact
            ? pathname === href
            : isProductsLink
              ? isProductsSection
              : isSettingsLink
                ? isSettingsSection
                : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <div key={href} className="shrink-0 md:shrink">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-all duration-200 sm:gap-3 sm:px-3 sm:py-2 sm:text-sm",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                {label}
              </Link>
              {isProductsLink && isProductsSection ? (
                <div className="mt-1 ml-2 hidden space-y-0.5 border-l border-border pl-3 md:block">
                  {productSubNav.map((item) => {
                    const subActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={subActive ? "page" : undefined}
                        className={cn(
                          "block rounded-md px-2 py-1.5 text-xs font-medium transition-colors duration-200",
                          subActive
                            ? "text-accent"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
              {isSettingsLink && isSettingsSection ? (
                <div className="mt-1 ml-2 hidden space-y-0.5 border-l border-border pl-3 md:block">
                  {settingsSubNav.map((item) => {
                    const subActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={subActive ? "page" : undefined}
                        className={cn(
                          "block rounded-md px-2 py-1.5 text-xs font-medium transition-colors duration-200",
                          subActive
                            ? "text-accent"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>
      <div className="hidden space-y-3 border-t border-border p-4 md:block">
        <Link
          href="/"
          target="_blank"
          rel="noopener"
          className="flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ExternalLink className="size-3.5" aria-hidden />
          View storefront
        </Link>
        {user ? (
          <div className="flex items-center gap-3 rounded-lg bg-secondary/60 p-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {user.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">{user.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">
                {user.email}
              </p>
            </div>
            <form action={logoutAction}>
              <input type="hidden" name="csrf" value={csrf} />
              <button
                type="submit"
                aria-label="Sign out"
                title="Sign out"
                className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
              >
                <LogOut className="size-4" aria-hidden />
              </button>
            </form>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
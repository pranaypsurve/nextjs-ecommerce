"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Lock,
  Menu,
  Search,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";

import {
  AccountMenu,
  MobileAccountSection,
  type HeaderUser,
} from "@/components/layout/auth-nav-actions";
import { HeaderSearch } from "@/components/layout/header-search";
import { storeContainer } from "@/components/store/store-chrome";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CartDrawer } from "@/features/cart/components/cart-drawer";
import { useCart } from "@/features/cart/components/cart-provider";
import { FREE_SHIPPING_THRESHOLD_MINOR } from "@/lib/commerce/shipping";
import { SITE_NAME, SITE_NAME_SHORT } from "@/lib/seo/site";
import { cn, formatCurrency } from "@/lib/utils";

export type HeaderCategory = { name: string; slug: string };

type StoreHeaderProps = {
  user?: HeaderUser | null;
  categories?: HeaderCategory[];
};

const MAX_NAV_CATEGORIES = 5;

function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${SITE_NAME} home`}
      className={cn(
        "flex items-center gap-2 font-display text-lg tracking-tight text-foreground transition-opacity hover:opacity-80 sm:text-xl",
        className,
      )}
    >
      <Store className="size-5 shrink-0 text-accent" aria-hidden />
      <span className="sm:hidden">{SITE_NAME_SHORT}</span>
      <span className="hidden sm:inline">{SITE_NAME}</span>
    </Link>
  );
}

export function StoreHeader({ user = null, categories = [] }: StoreHeaderProps) {
  const { itemCount, openDrawer } = useCart();
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Checkout: distraction-free header (no nav, search or upsell).
  if (pathname.startsWith("/checkout")) {
    return (
      <header className="border-b border-border/70 bg-background">
        <div className={cn(storeContainer, "flex h-16 items-center justify-between")}>
          <Logo />
          <p className="hidden items-center gap-1.5 text-sm text-muted-foreground sm:flex">
            <Lock className="size-4 text-success" aria-hidden />
            Secure checkout
          </p>
          <Button asChild variant="ghost" size="sm">
            <Link href="/cart">
              <ArrowLeft className="size-4" aria-hidden />
              Back to bag
            </Link>
          </Button>
        </div>
      </header>
    );
  }

  const navCategories = categories.slice(0, MAX_NAV_CATEGORIES);

  const navItems = [
    { href: "/products", label: "Shop all", match: (p: string) => p === "/products" },
    ...navCategories.map((c) => ({
      href: `/category/${c.slug}`,
      label: c.name,
      match: (p: string) => p === `/category/${c.slug}`,
    })),
    {
      href: "/products?sale=1",
      label: "Sale",
      match: () => false,
    },
  ];

  return (
    <>
      <div className="bg-primary text-primary-foreground">
        <div
          className={cn(
            storeContainer,
            "flex items-center justify-center gap-2 py-2 text-center text-xs font-medium sm:text-sm",
          )}
        >
          <Truck className="size-4 shrink-0" aria-hidden />
          <p className="line-clamp-1">
            Up to 70% off on sarees & kurta sets · Free delivery over{" "}
            {formatCurrency(FREE_SHIPPING_THRESHOLD_MINOR)} ·{" "}
            <Link href="/products?sale=1" className="underline underline-offset-2">
              Shop offers
            </Link>
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/95 backdrop-blur-md">
        <div
          className={cn(
            storeContainer,
            "grid h-16 grid-cols-[auto_1fr_auto] items-center gap-3 lg:grid-cols-[auto_1fr_auto] lg:gap-8",
          )}
        >
          <div className="flex items-center gap-1">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="-ml-2 lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[min(100%,20rem)] overflow-y-auto">
                <SheetHeader>
                  <SheetTitle className="font-display text-xl">{SITE_NAME}</SheetTitle>
                  <SheetDescription className="sr-only">
                    Site navigation
                  </SheetDescription>
                </SheetHeader>
                <nav className="flex flex-col gap-0.5 px-2" aria-label="Mobile">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-secondary"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="px-2 pb-6">
                  <MobileAccountSection
                    user={user}
                    onNavigate={() => setMenuOpen(false)}
                  />
                </div>
              </SheetContent>
            </Sheet>
            <Logo className="hidden sm:flex" />
          </div>

          <div className="flex min-w-0 items-center justify-center lg:justify-start">
            <Logo className="sm:hidden" />
            <nav
              className="hidden items-center gap-1 lg:flex"
              aria-label="Main"
            >
              {navItems.map((item) => {
                const active = item.match(pathname);
                const isSale = item.label === "Sale";
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
                      isSale && "text-sale hover:text-sale",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center justify-end gap-0.5 sm:gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Search products"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((open) => !open)}
            >
              <Search className="size-5" />
            </Button>
            <AccountMenu user={user} />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="relative"
              aria-label={`Open shopping bag${itemCount > 0 ? `, ${itemCount} items` : ""}`}
              onClick={openDrawer}
            >
              <ShoppingBag className="size-5" />
              {itemCount > 0 ? (
                <Badge className="absolute -top-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full p-0 text-[10px]">
                  {itemCount > 99 ? "99+" : itemCount}
                </Badge>
              ) : null}
            </Button>
          </div>
        </div>
        <HeaderSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
      </header>

      <CartDrawer />
    </>
  );
}

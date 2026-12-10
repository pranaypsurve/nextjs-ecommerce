import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Shared storefront layout + typography (Tailwind only). */
export const storeContainer =
  "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

export const storeSectionY = "py-12 sm:py-16 lg:py-20";

export const storeTitle =
  "text-3xl font-semibold tracking-tight text-foreground sm:text-4xl";

export const storeHeading =
  "text-2xl font-semibold tracking-tight text-foreground sm:text-3xl";

export const storeSubheading =
  "text-lg font-semibold tracking-tight text-foreground";

export const storeLead =
  "mt-2 text-base leading-relaxed text-muted-foreground sm:text-lg";

export const storeBody = "text-sm leading-relaxed text-muted-foreground";

export function StoreMain({
  children,
  className,
  tight,
}: {
  children: ReactNode;
  className?: string;
  /** Less vertical padding (cart, checkout). */
  tight?: boolean;
}) {
  return (
    <div
      className={cn(
        storeContainer,
        tight ? "py-10 sm:py-12" : storeSectionY,
        className,
      )}
    >
      {children}
    </div>
  );
}

export function StorePageHeader({
  title,
  description,
  className,
}: {
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <header className={cn("mb-8 sm:mb-10", className)}>
      <h1 className={storeTitle}>{title}</h1>
      {description ? <p className={storeLead}>{description}</p> : null}
    </header>
  );
}

export function StoreSection({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn(storeContainer, storeSectionY, className)}>
      {children}
    </section>
  );
}
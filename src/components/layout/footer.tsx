import Link from "next/link";
import { MessageCircle, RotateCcw, ShieldCheck, Truck } from "lucide-react";

import { CopyrightYear } from "@/components/layout/copyright-year";
import { storeBody, storeContainer } from "@/components/store/store-chrome";
import { FREE_SHIPPING_THRESHOLD_MINOR } from "@/lib/commerce/shipping";
import { SITE_NAME, STORE_WHATSAPP_URL } from "@/lib/seo/site";
import { cn, formatCurrency } from "@/lib/utils";

const footerColumns = [
  {
    title: "Shop",
    links: [
      { href: "/category/sarees", label: "Sarees" },
      { href: "/category/kurti-sets", label: "Kurti sets" },
      { href: "/products?sale=1", label: "Offers" },
      { href: "/cart", label: "Shopping bag" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/faq", label: "FAQs" },
      { href: "/policies/return-policy", label: "Returns & refunds" },
      { href: "/policies/grievance-redressal", label: "Grievance redressal" },
      { href: "/policies", label: "All policies" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/account/profile", label: "My account" },
      { href: "/account/orders", label: "Track an order" },
      { href: "/login", label: "Sign in" },
      { href: "/register", label: "Create account" },
    ],
  },
] as const;

const trustItems = [
  {
    icon: Truck,
    title: "Free delivery",
    text: `On orders over ${formatCurrency(FREE_SHIPPING_THRESHOLD_MINOR)}`,
  },
  {
    icon: RotateCcw,
    title: "Easy returns",
    text: "Hassle-free return window",
  },
  {
    icon: ShieldCheck,
    title: "Secure checkout",
    text: "Encrypted, protected payments",
  },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border/70 bg-secondary/40">
      <div className="border-b border-border/70">
        <ul className={cn(storeContainer, "grid gap-6 py-8 sm:grid-cols-3")}>
          {trustItems.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background text-accent ring-1 ring-border">
                <Icon className="size-5" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className={cn(storeContainer, "py-12 sm:py-14")}>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="font-display text-2xl">{SITE_NAME}</p>
            <p className={cn(storeBody, "mt-3 max-w-sm")}>
              Sarees, kurta sets and kurtis for the modern Indian woman — festive
              offers, trusted fabrics, and room to grow with you.
            </p>
            {STORE_WHATSAPP_URL ? (
              <a
                href={STORE_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline"
              >
                <MessageCircle className="size-4 text-success" aria-hidden />
                Chat on WhatsApp
              </a>
            ) : null}
          </div>
          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="text-sm font-semibold text-foreground">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={cn(storeBody, "transition-colors hover:text-foreground")}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border/60 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className={storeBody}>
            © <CopyrightYear /> {SITE_NAME}. All rights reserved.
          </p>
          <p className={storeBody}>Prices in INR · Inclusive of all taxes</p>
        </div>
      </div>
    </footer>
  );
}

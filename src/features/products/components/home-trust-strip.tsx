import { Banknote, RotateCcw, Star, Truck } from "lucide-react";

import { storeContainer } from "@/components/store/store-chrome";
import { FREE_SHIPPING_THRESHOLD_MINOR } from "@/lib/commerce/shipping";
import { cn, formatCurrency } from "@/lib/utils";

const ITEMS = [
  {
    icon: Star,
    title: "Loved by women across India",
    text: "Quality fabrics & honest pricing — growing with every order.",
  },
  {
    icon: Truck,
    title: "Free shipping",
    text: `On orders above ${formatCurrency(FREE_SHIPPING_THRESHOLD_MINOR)}`,
  },
  {
    icon: Banknote,
    title: "COD available",
    text: "Pay when your order reaches you (demo checkout).",
  },
  {
    icon: RotateCcw,
    title: "Easy returns",
    text: "Simple return window on unused pieces.",
  },
] as const;

export function HomeTrustStrip() {
  return (
    <section className="border-b border-border/60 bg-card/80">
      <ul
        className={cn(
          storeContainer,
          "grid grid-cols-2 gap-4 py-6 sm:grid-cols-4 sm:gap-6 sm:py-8",
        )}
      >
        {ITEMS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-3">
            <Icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
            <div>
              <p className="text-sm font-semibold leading-snug">{title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
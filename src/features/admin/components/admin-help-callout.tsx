import { Info } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type AdminHelpCalloutProps = {
  children: ReactNode;
  className?: string;
  /** Accessible name for the aside (defaults to “How this works”). */
  title?: string;
};

export function AdminHelpCallout({
  children,
  className,
  title = "How this works",
}: AdminHelpCalloutProps) {
  return (
    <aside
      className={cn(
        "flex gap-2.5 rounded-lg border border-border bg-muted/30 p-3 text-sm leading-relaxed text-muted-foreground",
        className,
      )}
      aria-label={title}
    >
      <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
      <div className="min-w-0 [&_strong]:font-medium [&_strong]:text-foreground">
        <p className="sr-only">{title}</p>
        {children}
      </div>
    </aside>
  );
}
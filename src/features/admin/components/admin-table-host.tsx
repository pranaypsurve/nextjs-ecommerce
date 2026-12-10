import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Grows to fill remaining viewport so {@link AdminDataTable} can scroll internally. */
export function AdminTableHost({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-[var(--admin-table-viewport-h)] w-full min-w-0 flex-1 flex-col",
        className,
      )}
    >
      {children}
    </div>
  );
}
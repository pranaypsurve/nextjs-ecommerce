import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Vertical rhythm for admin pages; use flex-1 + min-h-0 when hosting tall tables. */
export function AdminPageFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-0 w-full min-w-0 flex-1 flex-col gap-6 lg:gap-7",
        className,
      )}
    >
      {children}
    </div>
  );
}
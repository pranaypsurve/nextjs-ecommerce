import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type AdminContentShellProps = {
  children: ReactNode;
  className?: string;
};

/** Edge-to-edge admin workspace (only sidebar + small gutters). */
export function AdminContentShell({
  children,
  className,
}: AdminContentShellProps) {
  return (
    <div
      className={cn(
        "flex min-h-full w-full min-w-0 flex-1 flex-col",
        className,
      )}
    >
      <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col gap-6 px-4 py-4 sm:gap-7 sm:px-5 sm:py-6 lg:gap-8 lg:px-6 lg:py-7">
        {children}
      </div>
    </div>
  );
}
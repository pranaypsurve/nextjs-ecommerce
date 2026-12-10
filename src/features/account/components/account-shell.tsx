import type { ReactNode } from "react";

import { AccountNav } from "@/features/account/components/account-nav";

export function AccountShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:gap-12">
      <aside className="shrink-0 lg:w-56">
        <AccountNav />
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
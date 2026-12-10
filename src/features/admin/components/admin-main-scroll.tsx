import type { ReactNode } from "react";

/**
 * Scrollable admin content region; keeps the outer admin shell (viewport) fixed.
 */
export function AdminMainScroll({ children }: { children: ReactNode }) {
  return (
    <div className="admin-scrollbar relative z-[1] flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain">
      {children}
    </div>
  );
}
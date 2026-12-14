"use client";

import {
  Children,
  type ReactNode,
  useMemo,
  useState,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { AdminInfoHint } from "@/features/admin/components/admin-info-hint";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const ADMIN_TABLE_PAGE_SIZE = 10;

type AdminDataTableProps = {
  headers: string[];
  columnHints?: Partial<Record<string, string>>;
  children: ReactNode;
  className?: string;
  /** Client-side pagination (10 rows per page). */
  paginate?: boolean;
  pageSize?: number;
  /** Stretch within {@link AdminTableHost} / flex parents. */
  fillAvailable?: boolean;
  /** When false, table grows with content (e.g. embedded edit forms). */
  constrainViewport?: boolean;
  emptyMessage?: string;
};

export function AdminDataTable({
  headers,
  columnHints,
  children,
  className,
  paginate = true,
  pageSize = ADMIN_TABLE_PAGE_SIZE,
  fillAvailable = true,
  constrainViewport = true,
  emptyMessage = "No records to show.",
}: AdminDataTableProps) {
  const allRows = useMemo(() => Children.toArray(children), [children]);
  const [page, setPage] = useState(1);

  const totalRows = allRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const currentPage = Math.min(page, totalPages);

  const visibleRows = useMemo(() => {
    if (!paginate || totalRows === 0) {
      return allRows;
    }
    const start = (currentPage - 1) * pageSize;
    return allRows.slice(start, start + pageSize);
  }, [allRows, currentPage, pageSize, paginate, totalRows]);

  const rangeStart = totalRows === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const rangeEnd = paginate
    ? Math.min(currentPage * pageSize, totalRows)
    : totalRows;

  const showPagination = paginate && totalRows > 0;

  return (
    <div
      className={cn(
        "flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm",
        fillAvailable && "min-h-0 flex-1",
        className,
      )}
    >
      <div
        className={cn(
          "admin-scrollbar min-h-0 overscroll-contain",
          constrainViewport
            ? cn(
                "overflow-auto",
                paginate
                  ? "h-[var(--admin-table-viewport-h)] max-h-[var(--admin-table-viewport-h)]"
                  : "max-h-[var(--admin-table-viewport-h)]",
              )
            : "overflow-x-auto overflow-y-visible",
        )}
      >
        <table className="w-full min-w-[32rem] border-collapse text-left text-xs sm:min-w-[40rem] sm:text-sm [&_td]:px-3 [&_td]:py-2.5 sm:[&_td]:px-4 sm:[&_td]:py-3 [&_th]:whitespace-nowrap">
          <thead className="sticky top-0 z-10 bg-card shadow-[0_1px_0_0_var(--border)]">
            <tr className="bg-secondary/80 backdrop-blur-sm">
              {headers.map((header) => {
                const hint = columnHints?.[header];
                return (
                  <th
                    key={header}
                    scope="col"
                    className="h-[var(--admin-table-header-h)] px-2 py-2 font-medium text-muted-foreground sm:px-4"
                  >
                    <span className="inline-flex items-center gap-0.5">
                      {header}
                      {hint ? (
                        <AdminInfoHint label={`About the ${header} column`}>
                          {hint}
                        </AdminInfoHint>
                      ) : null}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {totalRows === 0 ? (
              <tr>
                <td
                  colSpan={headers.length}
                  className="px-4 py-10 text-center text-sm text-muted-foreground"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              visibleRows
            )}
          </tbody>
        </table>
      </div>

      {showPagination ? (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border bg-secondary/30 px-3 py-2.5 sm:px-4">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              {rangeStart}–{rangeEnd}
            </span>{" "}
            of {totalRows}
            <span className="hidden sm:inline"> · {pageSize} per page</span>
          </p>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-8"
              disabled={currentPage <= 1}
              onClick={() => setPage(Math.max(1, currentPage - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </Button>
            <span className="min-w-[5rem] text-center text-xs tabular-nums text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-8"
              disabled={currentPage >= totalPages}
              onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
              aria-label="Next page"
            >
              <ChevronRight className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
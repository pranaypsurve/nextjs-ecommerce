"use client";

import type { MatrixRowState } from "@/features/admin/lib/product-options-matrix";
import { parseMatrixPriceKey } from "@/features/admin/lib/product-options-matrix";
import { AdminDataTable } from "@/features/admin/components/admin-data-table";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PriceColumn = {
  key: string;
  label: string;
};

type AdminVariantMatrixEditorProps = {
  rows: MatrixRowState[];
  priceColumns: PriceColumn[];
  onChange: (rows: MatrixRowState[]) => void;
};

export function AdminVariantMatrixEditor({
  rows,
  priceColumns,
  onChange,
}: AdminVariantMatrixEditorProps) {
  function patchRow(signature: string, patch: Partial<MatrixRowState>) {
    onChange(
      rows.map((row) =>
        row.signature === signature ? { ...row, ...patch } : row,
      ),
    );
  }

  function patchPrice(signature: string, key: string, amount: number) {
    onChange(
      rows.map((row) => {
        if (row.signature !== signature) {
          return row;
        }
        return {
          ...row,
          priceAmounts: { ...row.priceAmounts, [key]: amount },
        };
      }),
    );
  }

  const headers = [
    "On",
    "Rank",
    "Variant",
    "SKU",
    "Stock",
    ...priceColumns.map((col) => col.label),
    "Weight",
    "HS code",
  ];

  return (
    <AdminDataTable
      fillAvailable={false}
      headers={headers}
      emptyMessage="Select option values to generate variant combinations."
    >
      {rows.map((row) => (
        <tr
          key={row.signature}
          className={cn(
            "align-top",
            !row.shouldCreate && "bg-muted/40 opacity-70",
          )}
        >
          <td className="px-2 py-2">
            <input
              type="checkbox"
              checked={row.shouldCreate}
              aria-label={`Create variant ${row.title}`}
              onChange={(e) =>
                patchRow(row.signature, { shouldCreate: e.target.checked })
              }
              className="size-4 rounded border-input"
            />
          </td>
          <td className="px-2 py-2">
            <Input
              type="number"
              min={0}
              className="h-8 w-14 text-xs"
              value={row.rank}
              onChange={(e) =>
                patchRow(row.signature, {
                  rank: Number.parseInt(e.target.value, 10) || 0,
                })
              }
            />
          </td>
          <td className="px-2 py-2">
            <Input
              className="mb-1 h-8 text-xs"
              value={row.title}
              onChange={(e) =>
                patchRow(row.signature, { title: e.target.value })
              }
            />
            <p className="text-[10px] text-muted-foreground">
              {Object.entries(row.optionsMap)
                .map(([k, v]) => `${k}: ${v}`)
                .join(" · ")}
            </p>
          </td>
          <td className="px-2 py-2">
            <Input
              className="h-8 font-mono text-xs"
              value={row.sku}
              onChange={(e) =>
                patchRow(row.signature, { sku: e.target.value })
              }
            />
          </td>
          <td className="px-2 py-2">
            <Input
              type="number"
              min={0}
              className="h-8 w-16 text-xs"
              value={row.stock}
              onChange={(e) =>
                patchRow(row.signature, {
                  stock: Number.parseInt(e.target.value, 10) || 0,
                })
              }
            />
          </td>
          {priceColumns.map((col) => (
            <td key={col.key} className="px-2 py-2">
              <Input
                type="number"
                min={0}
                step={0.01}
                className="h-8 w-20 text-xs tabular-nums"
                value={row.priceAmounts[col.key] ?? 0}
                onChange={(e) =>
                  patchPrice(
                    row.signature,
                    col.key,
                    Number.parseFloat(e.target.value) || 0,
                  )
                }
                aria-label={`Price ${col.label} for ${row.sku}`}
              />
              <span className="mt-0.5 block text-[10px] text-muted-foreground">
                {parseMatrixPriceKey(col.key).currencyCode} major
              </span>
            </td>
          ))}
          <td className="px-2 py-2">
            <Input
              className="h-8 w-16 text-xs"
              value={row.weight}
              onChange={(e) =>
                patchRow(row.signature, { weight: e.target.value })
              }
              placeholder="kg"
            />
          </td>
          <td className="px-2 py-2">
            <Input
              className="h-8 w-20 text-xs"
              value={row.hsCode}
              onChange={(e) =>
                patchRow(row.signature, { hsCode: e.target.value })
              }
            />
          </td>
        </tr>
      ))}
    </AdminDataTable>
  );
}
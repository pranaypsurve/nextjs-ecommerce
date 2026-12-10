"use client";

import { useId, useRef } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AdminProductOption } from "@/features/admin/repositories/catalog";
import { cn } from "@/lib/utils";

export type WizardOptionRow = {
  key: string;
  mode: "existing" | "new";
  existingOptionId?: string;
  title: string;
  selectedValueIds: string[];
  newValues: string[];
};

type AdminProductOptionsBuilderProps = {
  catalogOptions: AdminProductOption[];
  rows: WizardOptionRow[];
  onChange: (rows: WizardOptionRow[]) => void;
};

export function AdminProductOptionsBuilder({
  catalogOptions,
  rows,
  onChange,
}: AdminProductOptionsBuilderProps) {
  function addExisting(optionId: string) {
    const opt = catalogOptions.find((o) => o.id === optionId);
    if (!opt || rows.some((r) => r.existingOptionId === optionId)) {
      return;
    }
    onChange([
      ...rows,
      {
        key: crypto.randomUUID(),
        mode: "existing",
        existingOptionId: optionId,
        title: opt.label,
        selectedValueIds: [],
        newValues: [],
      },
    ]);
  }

  function addNew(title: string) {
    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }
    onChange([
      ...rows,
      {
        key: crypto.randomUUID(),
        mode: "new",
        title: trimmed,
        selectedValueIds: [],
        newValues: ["Default"],
      },
    ]);
  }

  function updateRow(key: string, patch: Partial<WizardOptionRow>) {
    onChange(rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function removeRow(key: string) {
    onChange(rows.filter((r) => r.key !== key));
  }

  function toggleValueId(row: WizardOptionRow, valueId: string, on: boolean) {
    const set = new Set(row.selectedValueIds);
    if (on) {
      set.add(valueId);
    } else {
      set.delete(valueId);
    }
    updateRow(row.key, { selectedValueIds: [...set] });
  }

  function addAdhocValue(row: WizardOptionRow, raw: string) {
    const value = raw.trim();
    if (!value || row.newValues.includes(value)) {
      return;
    }
    updateRow(row.key, { newValues: [...row.newValues, value] });
  }

  const unusedCatalog = catalogOptions.filter(
    (o) => !rows.some((r) => r.existingOptionId === o.id),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {unusedCatalog.map((opt) => (
          <Button
            key={opt.id}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => addExisting(opt.id)}
          >
            + {opt.label}
          </Button>
        ))}
        <NewOptionButton onAdd={addNew} />
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Add at least one product option (from catalog or type a new label).
        </p>
      ) : null}

      {rows.map((row) => {
        const catalog =
          row.mode === "existing"
            ? catalogOptions.find((o) => o.id === row.existingOptionId)
            : undefined;

        return (
          <div
            key={row.key}
            className="rounded-lg border border-border bg-muted/20 p-4"
          >
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-medium">{row.title}</p>
                <Badge variant="outline" className="mt-1 text-[10px]">
                  {row.mode === "existing" ? "Catalog option" : "Product-only"}
                </Badge>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove option ${row.title}`}
                onClick={() => removeRow(row.key)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>

            {catalog ? (
              <div className="flex flex-wrap gap-2">
                {catalog.values.map((val) => {
                  const active = row.selectedValueIds.includes(val.id);
                  return (
                    <button
                      key={val.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleValueId(row, val.id, !active)}
                      className={cn(
                        "rounded-md border px-3 py-1.5 text-sm transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:bg-accent",
                      )}
                    >
                      {val.value}
                    </button>
                  );
                })}
              </div>
            ) : null}

            <AdhocValuesEditor
              label={row.mode === "new" ? "Values" : "Additional values"}
              values={row.newValues}
              onAdd={(v) => addAdhocValue(row, v)}
              onRemove={(v) =>
                updateRow(row.key, {
                  newValues: row.newValues.filter((x) => x !== v),
                })
              }
            />
          </div>
        );
      })}
    </div>
  );
}

function NewOptionButton({ onAdd }: { onAdd: (title: string) => void }) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  function commit() {
    const value = inputRef.current?.value ?? "";
    onAdd(value);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-1">
      <Input
        ref={inputRef}
        id={inputId}
        placeholder="New option label…"
        className="h-8 w-36 text-xs"
        aria-label="New option label"
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
        }}
      />
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="h-8 gap-1"
        onClick={commit}
      >
        <Plus className="size-3" aria-hidden />
        New
      </Button>
    </div>
  );
}

function AdhocValuesEditor({
  label,
  values,
  onAdd,
  onRemove,
}: {
  label: string;
  values: string[];
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function commit() {
    const value = inputRef.current?.value ?? "";
    onAdd(value);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <div className="mt-3 space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-2">
        {values.map((val) => (
          <span
            key={val}
            className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1 text-xs"
          >
            {val}
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground"
              aria-label={`Remove value ${val}`}
              onClick={() => onRemove(val)}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          ref={inputRef}
          placeholder="Add value…"
          className="h-8 max-w-xs text-xs"
          aria-label="Add option value"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit();
            }
          }}
        />
        <Button type="button" size="sm" variant="outline" className="h-8" onClick={commit}>
          Add
        </Button>
      </div>
    </div>
  );
}
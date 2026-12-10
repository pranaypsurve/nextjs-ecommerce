import Link from "next/link";

import { AdminInfoHint } from "@/features/admin/components/admin-info-hint";
import { getCsrfToken } from "@/lib/csrf";

type FieldConfig = {
  name: string;
  label: string;
  placeholder?: string;
  type?: "text" | "number" | "select" | "password" | "textarea";
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
  hint?: string;
};

type AdminEditFormProps = {
  action: (formData: FormData) => Promise<void>;
  entityId: string | number;
  idFieldName?: string;
  fields: FieldConfig[];
  defaults: Record<string, string | number | null | undefined>;
  submitLabel?: string;
  cancelHref: string;
};

export async function AdminEditForm({
  action,
  entityId,
  idFieldName = "id",
  fields,
  defaults,
  submitLabel = "Save changes",
  cancelHref,
}: AdminEditFormProps) {
  const csrf = await getCsrfToken();

  return (
    <form
      action={action}
      className="mb-6 w-full max-w-3xl space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6 lg:max-w-4xl"
    >
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name={idFieldName} value={String(entityId)} />
      {fields.map((field) => {
        const defaultValue =
          defaults[field.name] !== null && defaults[field.name] !== undefined
            ? String(defaults[field.name])
            : "";

        return (
          <div key={field.name} className="space-y-1">
            <div className="flex items-center gap-1">
              <label
                htmlFor={field.name}
                className="text-xs font-medium text-muted-foreground"
              >
                {field.label}
              </label>
              {field.hint ? (
                <AdminInfoHint label={`About ${field.label}`}>
                  {field.hint}
                </AdminInfoHint>
              ) : null}
            </div>
            {field.type === "select" ? (
              <select
                id={field.name}
                name={field.name}
                defaultValue={defaultValue}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {field.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : field.type === "textarea" ? (
              <textarea
                id={field.name}
                name={field.name}
                defaultValue={defaultValue}
                rows={4}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            ) : (
              <input
                id={field.name}
                name={field.name}
                type={field.type ?? "text"}
                defaultValue={defaultValue}
                placeholder={field.placeholder}
                required={field.required}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
              />
            )}
          </div>
        );
      })}
      <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:flex-wrap">
        <button
          type="submit"
          className="h-9 w-full rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground sm:w-auto"
        >
          {submitLabel}
        </button>
        <Link
          href={cancelHref}
          className="inline-flex h-9 w-full items-center justify-center rounded-md border border-border px-4 text-sm font-medium hover:bg-muted sm:w-auto"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
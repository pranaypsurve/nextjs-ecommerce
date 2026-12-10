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

type AdminCrudFormProps = {
  action: (formData: FormData) => Promise<void>;
  fields: FieldConfig[];
  submitLabel: string;
};

export async function AdminCrudForm({
  action,
  fields,
  submitLabel,
}: AdminCrudFormProps) {
  const csrf = await getCsrfToken();

  return (
    <form
      action={action}
      className="mb-6 flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-end"
    >
      <input type="hidden" name="csrf" value={csrf} />
      {fields.map((field) => (
        <div
          key={field.name}
          className="w-full min-w-0 space-y-1 sm:min-w-[10rem] sm:flex-1"
        >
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
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">—</option>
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
              placeholder={field.placeholder}
              required={field.required ?? false}
              rows={3}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          ) : (
            <input
              id={field.name}
              name={field.name}
              type={field.type ?? "text"}
              placeholder={field.placeholder}
              required={field.required ?? field.name === "name"}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            />
          )}
        </div>
      ))}
      <button
        type="submit"
        className="h-9 w-full shrink-0 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground sm:w-auto"
      >
        {submitLabel}
      </button>
    </form>
  );
}
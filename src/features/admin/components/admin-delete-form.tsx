import { getCsrfToken } from "@/lib/csrf";

export async function AdminDeleteForm({
  action,
  id,
}: {
  action: (formData: FormData) => Promise<void>;
  id: string | number;
}) {
  const csrf = await getCsrfToken();

  return (
    <form action={action}>
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="id" value={String(id)} />
      <button
        type="submit"
        className="text-xs font-medium text-sale hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-label="Delete this record permanently"
      >
        Delete
      </button>
    </form>
  );
}
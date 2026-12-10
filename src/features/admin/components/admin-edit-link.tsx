import Link from "next/link";

export function AdminEditLink({
  href,
  label = "Edit",
}: {
  href: string;
  label?: string;
}) {
  return (
    <Link
      href={href}
      className="text-xs font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      {label}
    </Link>
  );
}
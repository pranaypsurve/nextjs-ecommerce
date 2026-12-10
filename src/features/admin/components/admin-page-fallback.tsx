import { Skeleton } from "@/components/ui/skeleton";

export function AdminPageFallback() {
  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-3 border-b border-border pb-6">
        <Skeleton className="h-9 w-48 sm:w-64" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-36 w-full rounded-xl" />
        ))}
      </div>
      <Skeleton className="min-h-[16rem] w-full flex-1 rounded-xl" />
    </div>
  );
}
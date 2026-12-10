import { Skeleton } from "@/components/ui/skeleton";

export function OrderDetailFallback() {
  return (
    <div className="space-y-8">
      <h1 className="sr-only">Loading order details</h1>
      <div className="flex justify-between gap-3">
        <Skeleton className="h-9 w-28" />
        <Skeleton className="h-9 w-36" />
      </div>
      <Skeleton className="h-44 rounded-2xl sm:h-52" />
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-56 rounded-xl" />
      </div>
    </div>
  );
}
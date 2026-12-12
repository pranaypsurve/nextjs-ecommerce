import { Badge } from "@/components/ui/badge";
import type { PaymentDisplayStatus } from "@/features/admin/lib/order-display";
import { paymentStatusLabel } from "@/features/admin/lib/order-display";
import { cn } from "@/lib/utils";

const styles: Record<PaymentDisplayStatus, string> = {
  pending: "bg-amber-100 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100",
  captured: "bg-emerald-100 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-100",
  cod: "bg-sky-100 text-sky-950 dark:bg-sky-950/40 dark:text-sky-100",
  failed: "bg-muted text-muted-foreground",
  refunded: "bg-violet-100 text-violet-950 dark:bg-violet-950/40 dark:text-violet-100",
  partial_refund:
    "bg-violet-50 text-violet-900 dark:bg-violet-950/30 dark:text-violet-100",
};

export function PaymentStatusBadge({ status }: { status: PaymentDisplayStatus }) {
  return (
    <Badge variant="secondary" className={cn("font-medium", styles[status])}>
      {paymentStatusLabel(status)}
    </Badge>
  );
}
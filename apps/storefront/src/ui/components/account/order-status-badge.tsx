import { CheckCircle2, Clock, type LucideIcon, PackageCheck, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import type { OrderStatusKey } from "@/lib/account/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<OrderStatusKey, { icon: LucideIcon; color: string }> = {
  UNFULFILLED: { icon: Clock, color: "text-muted-foreground" },
  PARTIALLY_FULFILLED: { icon: PackageCheck, color: "text-foreground" },
  FULFILLED: { icon: CheckCircle2, color: "text-success" },
  CANCELED: { icon: XCircle, color: "text-destructive" },
};

export function OrderStatusBadge({
  status,
  pill = false,
}: {
  status: OrderStatusKey;
  pill?: boolean;
}) {
  const t = useTranslations("orders.status");
  const { icon: Icon, color } = STATUS_STYLES[status];
  const label = t(status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-medium",
        color,
        pill && "rounded-full border border-border bg-background px-3 py-1",
      )}
    >
      <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      {pill ? (
        <span>{label}</span>
      ) : (
        <>
          <span className="hidden sm:inline">{label}</span>
          <span className="sr-only sm:hidden">{label}</span>
        </>
      )}
    </span>
  );
}

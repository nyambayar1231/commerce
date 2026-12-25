import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { OrderSummaryView } from "@/lib/account/types";
import { OrderStatusBadge } from "./order-status-badge";

export function OrderRow({ order }: { order: OrderSummaryView }) {
  const t = useTranslations("orders");

  return (
    <Link
      href={`/account/orders/${encodeURIComponent(order.id)}`}
      prefetch={false}
      className="flex items-center gap-4 rounded-card border border-border px-5 py-4 transition-colors hover:bg-secondary/30"
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{t("number", { number: order.number })}</p>
        <p className="text-sm text-muted-foreground">
          <time dateTime={order.createdIso}>{order.createdLabel}</time>
          <span aria-hidden="true"> · </span>
          {t("items", { count: order.itemCount })}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <OrderStatusBadge status={order.status} />
        <span className="text-sm font-bold tabular-nums text-foreground">{order.total}</span>
        <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
      </div>
    </Link>
  );
}

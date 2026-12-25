import { useTranslations } from "next-intl";
import type { OrderDetailView } from "@/lib/account/types";
import { AddressCard } from "@/ui/components/address/address-card";
import { OrderStatusBadge } from "./order-status-badge";
import { OrderTimeline } from "./order-timeline";

export function OrderDetail({ order }: { order: OrderDetailView }) {
  const t = useTranslations("orders");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-h1 text-balance">{t("number", { number: order.number })}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("placedOn", { date: order.createdLabel })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} pill />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="rounded-card border border-border">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-sm font-semibold">
                {t("itemsHeading", { count: order.itemCount })}
              </h2>
            </div>
            <ul className="divide-y divide-border">
              {order.lines.map((line) => (
                <li key={line.id} className="flex items-start justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{line.productName}</p>
                    {line.variantName ? (
                      <p className="text-sm text-muted-foreground">{line.variantName}</p>
                    ) : null}
                    <p className="text-sm text-muted-foreground">
                      {t("quantity", { count: line.quantity })}
                      <span aria-hidden="true"> · </span>
                      <span className="text-sm tabular-nums text-foreground">
                        {t("unitPrice", { price: line.unitPrice })}
                      </span>
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold tabular-nums text-foreground">
                    {line.totalPrice}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-2 border-t border-border px-5 py-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("subtotal")}</span>
                <span className="tabular-nums text-foreground">{order.subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t("shipping")}</span>
                <span className="tabular-nums text-foreground">{order.shipping}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
                <span>{t("total")}</span>
                <span className="tabular-nums text-foreground">{order.total}</span>
              </div>
            </div>
          </div>

          <OrderTimeline entries={order.timeline} />
        </div>

        <aside className="flex flex-col gap-4">
          <section className="rounded-card border border-border px-5 py-4">
            <h3 className="mb-2 text-sm font-semibold">{t("payment")}</h3>
            <p className="text-sm">{t(`paymentState.${order.paymentState}`)}</p>
          </section>

          {order.shippingMethod ? (
            <section className="rounded-card border border-border px-5 py-4">
              <h3 className="mb-2 text-sm font-semibold">{t("shippingMethod")}</h3>
              <p className="text-sm">{order.shippingMethod}</p>
            </section>
          ) : null}

          {order.shippingAddress ? (
            <section aria-labelledby="order-shipping-address">
              <h3 id="order-shipping-address" className="mb-2 text-sm font-semibold">
                {t("shippingAddress")}
              </h3>
              <AddressCard address={order.shippingAddress} className="h-auto" />
            </section>
          ) : null}

          {order.billingAddress ? (
            <section aria-labelledby="order-billing-address">
              <h3 id="order-billing-address" className="mb-2 text-sm font-semibold">
                {t("billingAddress")}
              </h3>
              <AddressCard address={order.billingAddress} className="h-auto" />
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

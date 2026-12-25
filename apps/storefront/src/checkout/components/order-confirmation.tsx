import { CheckCircle2, CreditCard, Mail, MapPin, Package } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { OrderConfirmationView } from "@/checkout/types";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/ui/components/account/order-status-badge";
import { AddressCard } from "@/ui/components/address/address-card";

/** The read-only order confirmation page for a token. */
export function OrderConfirmation({ confirmation }: { confirmation: OrderConfirmationView }) {
  const t = useTranslations("order");
  const tOrders = useTranslations("orders");
  const { order, email } = confirmation;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-8 md:flex-row">
        <div className="order-2 min-w-0 flex-1 rounded-lg border border-border bg-card p-6 md:order-1 md:p-8">
          <div className="space-y-8">
            <div className="space-y-4 text-center">
              <CheckCircle2 className="mx-auto size-12 text-success" aria-hidden="true" />
              <div>
                <p className="text-muted-foreground">
                  {tOrders("number", { number: order.number })}
                </p>
                <h1 className="mt-1 text-balance text-h1">{t("thankYou")}</h1>
                <div className="mt-2 flex justify-center">
                  <OrderStatusBadge status={order.status} pill />
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-border">
              <div className="border-b border-border bg-secondary p-4">
                <h2 className="font-semibold text-foreground">{t("confirmedTitle")}</h2>
                {email !== "" ? (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("confirmedEmail", { email })}
                  </p>
                ) : null}
              </div>

              <div className="space-y-4 p-4">
                {email !== "" ? (
                  <div className="flex items-start gap-3">
                    <Mail
                      className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{t("emailSent")}</p>
                      <p className="break-words text-sm text-muted-foreground">{email}</p>
                    </div>
                  </div>
                ) : null}

                {order.shippingAddress ? (
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="mb-2 text-sm font-medium">{tOrders("shippingAddress")}</p>
                      <AddressCard address={order.shippingAddress} />
                    </div>
                  </div>
                ) : null}

                {order.billingAddress ? (
                  <div className="flex items-start gap-3">
                    <CreditCard
                      className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="mb-2 text-sm font-medium">{tOrders("billingAddress")}</p>
                      <AddressCard address={order.billingAddress} />
                    </div>
                  </div>
                ) : null}

                {order.shippingMethod !== null ? (
                  <div className="flex items-start gap-3">
                    <Package
                      className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{tOrders("shippingMethod")}</p>
                      <p className="text-sm text-muted-foreground">{order.shippingMethod}</p>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col items-center gap-3">
              <Button asChild className="min-w-[200px]">
                <Link href="/products">{t("continueShopping")}</Link>
              </Button>
            </div>
          </div>
        </div>

        <aside className="order-1 md:sticky md:top-8 md:order-2 md:w-[34%] md:shrink-0 md:self-start">
          <section
            aria-labelledby="order-items-title"
            className="overflow-hidden rounded-lg border border-border bg-card p-6"
          >
            <h2 id="order-items-title" className="mb-4 text-lg font-semibold">
              {tOrders("itemsHeading", { count: order.itemCount })}
            </h2>
            <ul className="divide-y divide-border">
              {order.lines.map((line) => (
                <li
                  key={line.id}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">{line.productName}</p>
                    {line.variantName ? (
                      <p className="text-sm text-muted-foreground">{line.variantName}</p>
                    ) : null}
                    <p className="text-sm text-muted-foreground">
                      {tOrders("quantity", { count: line.quantity })}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold tabular-nums text-foreground">
                    {line.totalPrice}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-2 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{tOrders("subtotal")}</dt>
                <dd className="tabular-nums text-foreground">{order.subtotal}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">{tOrders("shipping")}</dt>
                <dd className="tabular-nums text-foreground">{order.shipping}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-lg font-bold">
                <dt>{tOrders("total")}</dt>
                <dd className="tabular-nums text-foreground">{order.total}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}

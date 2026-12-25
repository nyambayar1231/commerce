import Link from "next/link";
import { useTranslations } from "next-intl";
import type { CheckoutView } from "@/checkout/types";
import { LineThumbnail } from "@/ui/components/cart/line-thumbnail";

/** Read-only summary of the checkout's lines and totals. */
export function OrderSummary({ checkout }: { checkout: CheckoutView }) {
  const t = useTranslations("checkout.summary");

  return (
    <section aria-labelledby="checkout-summary-title" className="p-6">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 id="checkout-summary-title" className="text-lg font-semibold">
          {t("title")}
        </h2>
        <Link
          href="/cart"
          className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {t("editCart")}
        </Link>
      </div>

      <ul className="divide-y divide-border">
        {checkout.lines.map((line) => (
          <li key={line.id} className="flex gap-4 py-4 first:pt-0">
            <LineThumbnail image={line.image} productName={line.productName} className="size-16" />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-medium text-foreground">{line.productName}</p>
              {line.variantName !== "" ? (
                <p className="mt-0.5 text-sm text-muted-foreground">{line.variantName}</p>
              ) : null}
              <p className="mt-1 text-sm text-muted-foreground">
                {t("quantity", { count: line.quantity })}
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
          <dt className="text-muted-foreground">{t("subtotal")}</dt>
          <dd className="tabular-nums text-foreground">{checkout.subtotal}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">{t("shipping")}</dt>
          {checkout.hasDeliveryMethod ? (
            <dd className="tabular-nums text-foreground">{checkout.shipping}</dd>
          ) : (
            <dd className="text-foreground">{t("shippingPending")}</dd>
          )}
        </div>
        <div className="flex justify-between border-t border-border pt-3 text-lg font-bold">
          <dt>{t("total")}</dt>
          <dd className="tabular-nums text-foreground">{checkout.total}</dd>
        </div>
      </dl>
    </section>
  );
}

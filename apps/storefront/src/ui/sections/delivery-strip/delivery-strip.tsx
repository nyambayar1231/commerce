import { Truck } from "lucide-react";
import { useTranslations } from "next-intl";
import type { DeliveryPriceView } from "@/lib/content/types";

// Direction A's delivery strip (M17.4c): a truck, the shop's city delivery line and the cheapest
// price the API reports. One line from `sm`; on phones the price wraps under the label. No delivery
// day or time, ever (system.md §9); the price is `foreground` and already formatted (§2, §10.11).
// Several prices reuse the cards' "Эхлэх үнэ: {price}" (one label per intent, §7): a case ending
// after the price would follow the spoken number ("₮ 5,000" → "-аас"), so no fixed suffix works.

interface DeliveryStripProps {
  /** The cheapest price; the page hides the strip when the shop has no active method. */
  delivery: DeliveryPriceView;
}

/**
 * The home's delivery strip. A single sentence for assistive tech: the label, then the price. A
 * free method reads "Үнэгүй"; a single price reads as itself; several read "Эхлэх үнэ: …".
 */
export function DeliveryStrip({ delivery }: DeliveryStripProps) {
  const t = useTranslations("home");
  const tPlp = useTranslations("plp");
  const price =
    delivery.kind === "free"
      ? t("deliveryFree")
      : delivery.from
        ? tPlp("priceFrom", { price: delivery.price })
        : delivery.price;

  return (
    <div className="container-content mt-3">
      <p className="flex min-h-12 items-center gap-3 rounded-card bg-primary/8 px-4 py-3">
        <Truck className="size-5 shrink-0 text-primary" aria-hidden="true" />
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3">
          <span className="text-sm font-semibold text-primary md:text-base">{t("delivery")}</span>{" "}
          <span className="text-sm font-semibold tabular-nums text-foreground sm:ml-auto">
            {price}
          </span>
        </span>
      </p>
    </div>
  );
}

/**
 * The strip island's placeholder: the same box in grey, after the skeleton delay. Two lines tall
 * below `sm`, where the price wraps under the label, one line from `sm`.
 */
export function DeliveryStripSkeleton() {
  return (
    <div aria-hidden="true" className="container-content mt-3 animate-skeleton-delayed opacity-0">
      <div className="h-16 animate-pulse rounded-card bg-muted sm:h-12" />
    </div>
  );
}

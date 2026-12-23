import { Truck } from "lucide-react";
import { useTranslations } from "next-intl";
import type { DeliveryPriceView } from "@/lib/content/types";

/**
 * The hero's delivery line: the city and the cheapest price the API reports. A free method reads
 * "Үнэгүй"; several prices read "5,000₮-өөс". No delivery day or time, ever.
 */
export function DeliveryLine({ delivery }: { delivery: DeliveryPriceView }) {
  const t = useTranslations("home");
  const tPlp = useTranslations("plp");
  const price =
    delivery.kind === "free"
      ? t("deliveryFree")
      : delivery.from
        ? tPlp("priceFrom", { price: delivery.price })
        : delivery.price;
  return (
    <p className="flex items-center gap-2">
      <Truck className="size-5 shrink-0" aria-hidden="true" />
      <span>
        {t("delivery")}{" "}
        <span className="whitespace-nowrap font-extrabold tabular-nums">{price}</span>
      </span>
    </p>
  );
}

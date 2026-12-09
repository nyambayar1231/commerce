import { Check, Truck, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { VariantStock } from "@/lib/catalog/types";
import type { DeliveryPriceView } from "@/lib/content/types";
import { cn } from "@/lib/utils";

interface ProductFactsProps {
  /** The shop's cheapest active method; null when it has none, so the row is left out. */
  delivery: DeliveryPriceView | null;
  /** The selected variant's stock; null while nothing is selected, so the row is left out. */
  stock: { state: VariantStock; quantity: number | null } | null;
}

/**
 * Direction A's facts box (M17.6a): delivery and the selected variant's stock, in a bordered
 * box at the top of the buy box. No delivery day or time, ever (system.md §9). A product
 * without a category, a delivery method or a variant shows only what it has; with neither row
 * the box is absent.
 */
export function ProductFacts({ delivery, stock }: ProductFactsProps) {
  const t = useTranslations("pdp");
  const tHome = useTranslations("home");
  const tPlp = useTranslations("plp");

  const deliveryPrice =
    delivery === null
      ? null
      : delivery.kind === "free"
        ? t("deliveryFree")
        : t("deliveryFee", {
            price: delivery.from ? tPlp("priceFrom", { price: delivery.price }) : delivery.price,
          });

  if (deliveryPrice === null && stock === null) return null;

  return (
    <div className="rounded-card border border-border">
      {deliveryPrice !== null && (
        <div className="flex gap-3 p-4">
          <Truck className="size-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-primary">{tHome("delivery")}</p>
            <p className="text-sm text-foreground">{deliveryPrice}</p>
          </div>
        </div>
      )}
      {stock !== null && (
        <div className={cn("flex gap-3 p-4", deliveryPrice !== null && "border-t border-border")}>
          {stock.state === "outOfStock" ? (
            <X className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          ) : (
            <Check className="size-5 shrink-0 text-primary" aria-hidden="true" />
          )}
          <p className="text-sm text-foreground">
            {stock.state === "inStock"
              ? t("inStock")
              : stock.state === "lowStock"
                ? t("lowStock", { count: stock.quantity ?? 0 })
                : t("outOfStock")}
          </p>
        </div>
      )}
    </div>
  );
}

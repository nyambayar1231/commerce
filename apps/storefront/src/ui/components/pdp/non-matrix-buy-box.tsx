import Link from "next/link";
import { useTranslations } from "next-intl";
import type { VariantView } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

interface NonMatrixBuyBoxProps {
  variants: VariantView[];
  selectedVariantId: string | null;
  productSlug: string;
}

export function NonMatrixBuyBox({
  variants,
  selectedVariantId,
  productSlug,
}: NonMatrixBuyBoxProps) {
  const t = useTranslations("pdp");
  if (variants.length <= 1) return null;

  const pricesVary = new Set(variants.map((variant) => variant.price)).size > 1;

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-semibold">{t("variantsLabel")}</span>
      <div role="radiogroup" aria-label={t("variantsLabel")} className="flex flex-wrap gap-3">
        {variants.map((variant) => {
          const selected = variant.id === selectedVariantId;
          const soldOut = variant.stock === "outOfStock";
          const label = [
            variant.name,
            ...(pricesVary ? [variant.price] : []),
            ...(soldOut ? [t("outOfStock")] : []),
          ].join(", ");
          return (
            <Link
              key={variant.id}
              href={`/products/${productSlug}?variant=${variant.id}`}
              replace
              scroll={false}
              role="radio"
              aria-checked={selected}
              aria-current={selected ? "true" : undefined}
              aria-label={label}
              className={cn(
                "inline-flex min-h-11 min-w-18 items-center justify-center rounded-button border px-4 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                selected
                  ? "border-primary bg-primary/[0.08] text-primary ring-1 ring-primary"
                  : "border-input bg-background text-foreground hover:border-primary",
                soldOut && "text-muted-foreground line-through",
              )}
            >
              {variant.name}
              {pricesVary && (
                <span
                  className={cn("ml-2 text-xs", selected ? "opacity-80" : "text-muted-foreground")}
                >
                  {variant.price}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

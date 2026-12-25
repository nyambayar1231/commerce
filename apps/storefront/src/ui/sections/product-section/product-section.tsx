import Link from "next/link";
import { useTranslations } from "next-intl";
import type { AddToCartAction } from "@/lib/cart/types";
import type { ProductCardView } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";
import { ProductGrid } from "@/ui/components/plp/product-grid";
import { ProductsGridSkeleton } from "@/ui/components/plp/products-grid-skeleton";

interface ProductSectionProps {
  /** Unique on the page: the heading's id, which names the section. */
  headingId: string;
  heading: string;
  /** Never empty: the page leaves the section out instead. */
  items: ProductCardView[];
  viewAllHref: string;
  addAction: AddToCartAction;
  className?: string;
}

/** A row of the home page: a heading, the way to the full list, and some of its products. */
export function ProductSection({
  headingId,
  heading,
  items,
  viewAllHref,
  addAction,
  className,
}: ProductSectionProps) {
  const t = useTranslations("nav");
  return (
    <section aria-labelledby={headingId} className={cn("container-wide pt-10 md:pt-14", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={headingId} className="text-h1 text-balance">
          {heading}
        </h2>
        <Link
          href={viewAllHref}
          className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-primary hover:underline"
        >
          {/* The page has two of these links: the hidden heading tells them apart by name. */}
          <span className="sr-only">{t("viewAllScope", { label: heading })}</span> {t("viewAll")}
        </Link>
      </div>
      <ProductGrid items={items} addAction={addAction} className="mt-4 md:mt-6" />
    </section>
  );
}

export function ProductSectionSkeleton({
  itemCount = 10,
  className,
}: {
  itemCount?: number;
  className?: string;
}) {
  return (
    <section
      aria-hidden="true"
      className={cn("animate-skeleton-delayed pt-10 opacity-0 md:pt-14", className)}
    >
      <div className="container-wide flex min-h-11 items-center">
        <div className="h-7 w-40 animate-pulse rounded bg-muted" />
      </div>
      <ProductsGridSkeleton itemCount={itemCount} className="mt-4 py-0 md:mt-6" />
    </section>
  );
}

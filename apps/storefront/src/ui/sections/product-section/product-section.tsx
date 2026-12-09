// Adapted from saleor-storefront: src/ui/sections/featured-collection-section/featured-collection-section.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { AddToCartAction } from "@/lib/cart/types";
import type { ProductCardView } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";
import { ProductGrid } from "@/ui/components/plp/product-grid";
import { ProductsGridSkeleton } from "@/ui/components/plp/products-grid-skeleton";

// The home page's product section, adapted from Paper's featured collection section and made
// generic (M17.4b): a heading, a "view all" link and the product grid. The page uses it twice,
// for the featured collection and the newest products. The page hides the whole section when
// it has nothing to show, so this component always has products.

interface ProductSectionProps {
  /** A page-unique id for the heading, which labels the section. */
  headingId: string;
  /** The section's heading: the collection's name or a fixed message. */
  heading: string;
  items: ProductCardView[];
  /** The "view all" link's target: the section's full listing page. */
  viewAllHref: string;
  /** The `addToCart` Server Action for the cards' quick-add buttons. */
  addAction: AddToCartAction;
  className?: string;
}

/**
 * One product section: a heading, a "view all" link and the product grid. The page has two such
 * links, so each one's accessible name starts with the section's heading (the hidden prefix, as
 * `nav/category-browser.tsx` does it); the visible label stays "Бүгдийг үзэх".
 */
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
    <section
      className={cn("container-content pt-6 md:pt-12", className)}
      aria-labelledby={headingId}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={headingId} className="text-h2 text-balance">
          {heading}
        </h2>
        <Link
          href={viewAllHref}
          className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-primary hover:underline"
        >
          <span className="sr-only">{t("viewAllScope", { label: heading })}</span> {t("viewAll")}
        </Link>
      </div>
      <ProductGrid items={items} addAction={addAction} className="mt-3 md:mt-4" />
    </section>
  );
}

/**
 * The section island's placeholder: the same box, a pulsing heading bar and ten card-shaped
 * cells (the home sections' two rows of five), faded in after the skeleton delay (system.md §5).
 * The heading row keeps the real row's 44 px (the link's touch target). The heading keeps its own
 * container and the grid skeleton brings its own, so the side padding is applied once to each and
 * the grid's own vertical padding is removed.
 */
export function ProductSectionSkeleton({
  itemCount = 10,
  className,
}: {
  itemCount?: number;
  className?: string;
}) {
  return (
    <section
      className={cn("animate-skeleton-delayed pt-6 opacity-0 md:pt-12", className)}
      aria-hidden="true"
    >
      <div className="container-content flex min-h-11 items-center">
        <div className="h-7 w-40 animate-pulse rounded bg-muted" />
      </div>
      <ProductsGridSkeleton className="mt-3 py-0 md:mt-4" itemCount={itemCount} />
    </section>
  );
}

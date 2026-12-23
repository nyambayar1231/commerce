// Adapted from saleor-storefront: src/ui/components/plp/plp-page-loading.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { ProductsGridSkeleton } from "./products-grid-skeleton";

/** The filter bar's placeholder: the same sticky band, one pulsing row of controls. */
function PlpBarSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="sticky top-0 z-30 border-b border-border bg-background md:top-(--header-height) lg:top-[calc(var(--header-height)+var(--nav-row-height))]"
    >
      <div className="container-content flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
        <div className="h-11 w-40 animate-pulse rounded-button bg-muted" />
        <div className="h-11 w-40 animate-pulse rounded-button bg-muted" />
        <div className="h-11 w-56 animate-pulse rounded-button bg-muted" />
        <div className="h-11 w-44 animate-pulse rounded-button bg-muted" />
        <div className="h-11 w-20 animate-pulse rounded-button bg-muted" />
      </div>
    </div>
  );
}

/**
 * The grid island's placeholder: the bar plus a page of pulsing cards, so the swap causes no
 * layout shift. Delayed visibility avoids a flash on fast cached loads.
 */
export function PlpListingSkeleton() {
  return (
    <div className="animate-skeleton-delayed opacity-0">
      <PlpBarSkeleton />
      <ProductsGridSkeleton />
    </div>
  );
}

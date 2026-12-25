import { ProductsGridSkeleton } from "./products-grid-skeleton";
import { STICKY_BAND_CLASS } from "./sticky-band";

/** A listing before its products. It waits a moment before showing, so a fast load never flashes. */
export function PlpListingSkeleton() {
  return (
    <div className="animate-skeleton-delayed opacity-0">
      <FilterBarSkeleton />
      <ProductsGridSkeleton />
    </div>
  );
}

function FilterBarSkeleton() {
  return (
    <div aria-hidden="true" className={STICKY_BAND_CLASS}>
      <div className="container-wide flex items-center justify-between gap-4 py-4">
        <div className="h-11 w-36 animate-pulse rounded-button bg-muted" />
        <div className="h-11 w-36 animate-pulse rounded-button bg-muted" />
      </div>
    </div>
  );
}

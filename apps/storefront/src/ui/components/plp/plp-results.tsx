import { useTranslations } from "next-intl";
import type { AddToCartAction } from "@/lib/cart/types";
import type { FilterBarView, ListingParams, ListingView } from "@/lib/catalog/types";
import { Pagination } from "@/ui/components/pagination";
import { FilterBar, hasListingFilters } from "./filter-bar";
import { PlpEmptyFilterResults } from "./plp-empty-filter-results";
import { ProductGrid } from "./product-grid";

interface PlpResultsProps {
  params: ListingParams;
  filterView: FilterBarView;
  listing: ListingView;
  /** Drops the filters and keeps the order. */
  clearHref: string;
  previousHref: string | null;
  nextHref: string | null;
  addAction: AddToCartAction;
}

/** A listing page under its title: the filter bar, the products and the pages. */
export function PlpResults({
  params,
  filterView,
  listing,
  clearHref,
  previousHref,
  nextHref,
  addAction,
}: PlpResultsProps) {
  const t = useTranslations("plp");
  const filtered = hasListingFilters(params);
  return (
    <>
      <FilterBar
        view={filterView}
        filtered={filtered}
        clearHref={clearHref}
        totalCount={listing.totalCount}
      />
      <div className="container-wide py-8">
        {/* The cards' names are h3, so the outline needs an h2 between them and the page title. */}
        <h2 className="sr-only">{t("resultsHeading")}</h2>
        {listing.items.length > 0 ? (
          <ProductGrid items={listing.items} addAction={addAction} />
        ) : filtered ? (
          <PlpEmptyFilterResults clearHref={clearHref} />
        ) : (
          <p className="py-12 text-center text-lg text-muted-foreground">{t("emptyCatalog")}</p>
        )}
        <Pagination previousHref={previousHref} nextHref={nextHref} />
      </div>
    </>
  );
}

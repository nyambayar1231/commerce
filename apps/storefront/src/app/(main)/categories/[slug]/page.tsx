import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { addToCart } from "@/lib/cart/actions";
import { getCategory } from "@/lib/catalog/categories";
import { buildFilterBarView } from "@/lib/catalog/filter-bar-view";
import { getFilterOptions, getProductListing } from "@/lib/catalog/listing";
import {
  listingHref,
  paginationHrefs,
  parseListingParams,
  type RawSearchParams,
} from "@/lib/catalog/listing-params";
import { getEnv } from "@/lib/env";
import { descriptionOrUndefined } from "@/lib/seo/description";
import { getCategoryDescription } from "@/lib/seo/descriptions-data";
import {
  CategoryPageHeader,
  CategoryPageHeaderSkeleton,
} from "@/ui/components/plp/category-page-header";
import { PlpListingSkeleton } from "@/ui/components/plp/plp-page-loading";
import { PlpResults } from "@/ui/components/plp/plp-results";

// One category and its descendants (the API's `where.category` includes them). A synchronous
// shell; the islands resolve the slug and await `searchParams`. An unknown slug is a 404 —
// decided by `generateMetadata` and by the islands, never cached as one.

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [category, description] = await Promise.all([
    getCategory(slug),
    getCategoryDescription(slug),
  ]);
  if (category === null) notFound();
  return {
    title: category.name,
    description: descriptionOrUndefined(description),
    alternates: { canonical: `${getEnv().storefrontUrl}/categories/${category.slug}` },
  };
}

export default function CategoryPage({ params, searchParams }: PageProps) {
  return (
    <>
      <Suspense fallback={<CategoryPageHeaderSkeleton />}>
        <CategoryHeader params={params} />
      </Suspense>
      <Suspense fallback={<PlpListingSkeleton />}>
        <CategoryResults params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

/** The header: the category's name, its ancestors and its subcategories as tiles. */
async function CategoryHeader({ params }: Pick<PageProps, "params">) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (category === null) notFound();

  return (
    <CategoryPageHeader
      name={category.name}
      ancestors={category.ancestors}
      subcategories={category.children}
    />
  );
}

/** The results, scoped to the category: the category select is hidden, the collection one kept. */
async function CategoryResults({ params, searchParams }: PageProps) {
  const [{ slug }, search] = await Promise.all([params, searchParams]);
  const [category, options] = await Promise.all([getCategory(slug), getFilterOptions()]);
  if (category === null) notFound();

  const listingParams = parseListingParams(search);
  const scope = { kind: "category" as const, id: category.id, slug: category.slug };
  const listing = await getProductListing(scope, listingParams);
  const basePath = `/categories/${category.slug}`;
  const { previousHref, nextHref } = paginationHrefs(basePath, listingParams, listing.pageInfo);
  const clearHref = listingHref(basePath, listingParams, {
    category: undefined,
    collection: undefined,
    minPrice: undefined,
    maxPrice: undefined,
  });

  return (
    <PlpResults
      params={listingParams}
      filterView={buildFilterBarView(basePath, listingParams, options, "category")}
      listing={listing}
      clearHref={clearHref}
      previousHref={previousHref}
      nextHref={nextHref}
      addAction={addToCart}
    />
  );
}

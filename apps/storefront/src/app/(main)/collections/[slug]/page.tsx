import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { addToCart } from "@/lib/cart/actions";
import { getCollection } from "@/lib/catalog/collections";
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
import { getCollectionDescription } from "@/lib/seo/descriptions-data";
import {
  CategoryPageHeader,
  CategoryPageHeaderSkeleton,
} from "@/ui/components/plp/category-page-header";
import { PlpListingSkeleton } from "@/ui/components/plp/plp-page-loading";
import { PlpResults } from "@/ui/components/plp/plp-results";

// One collection's products. Same shape as the category page: a synchronous shell, the islands
// resolve the slug and await `searchParams`, an unknown slug is a 404.

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [collection, description] = await Promise.all([
    getCollection(slug),
    getCollectionDescription(slug),
  ]);
  if (collection === null) notFound();
  return {
    title: collection.name,
    description: descriptionOrUndefined(description),
    alternates: { canonical: `${getEnv().storefrontUrl}/collections/${collection.slug}` },
  };
}

export default function CollectionPage({ params, searchParams }: PageProps) {
  return (
    <>
      <Suspense fallback={<CategoryPageHeaderSkeleton back={null} />}>
        <CollectionHeader params={params} />
      </Suspense>
      <Suspense fallback={<PlpListingSkeleton />}>
        <CollectionResults params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

/** The collection's name; no phone back link, the bottom bar already has Нүүр. */
async function CollectionHeader({ params }: Pick<PageProps, "params">) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (collection === null) notFound();

  return (
    <CategoryPageHeader name={collection.name} ancestors={[]} subcategories={[]} back={null} />
  );
}

/** The results, scoped to the collection: the collection select is hidden, the category one kept. */
async function CollectionResults({ params, searchParams }: PageProps) {
  const [{ slug }, search] = await Promise.all([params, searchParams]);
  const [collection, options] = await Promise.all([getCollection(slug), getFilterOptions()]);
  if (collection === null) notFound();

  const listingParams = parseListingParams(search);
  const scope = { kind: "collection" as const, id: collection.id, slug: collection.slug };
  const listing = await getProductListing(scope, listingParams);
  const basePath = `/collections/${collection.slug}`;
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
      filterView={buildFilterBarView(basePath, listingParams, options, "collection")}
      listing={listing}
      clearHref={clearHref}
      previousHref={previousHref}
      nextHref={nextHref}
      addAction={addToCart}
    />
  );
}

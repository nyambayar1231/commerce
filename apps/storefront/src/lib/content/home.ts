import "server-only";

import { connection } from "next/server";
import { FeaturedCollectionDocument, ProductListingDocument } from "@/gql/graphql";
import { cachedQuery, tags } from "@/lib/api";
import { getCategoryTree } from "@/lib/catalog/categories";
import { sortInput } from "@/lib/catalog/listing";
import { toProductCard } from "@/lib/catalog/mappers";
import type { ProductCardView } from "@/lib/catalog/types";
import { categoryObjectKind } from "@/ui/weightless/kinds";
import type { CategoryTileView, FeaturedCollectionView } from "./types";

// The home page's data islands (ARCHITECTURE §10.4, §10.7). The product sections follow the
// `catalog/listing.ts` loader pattern: `connection()` first, then a `"use cache"` inner with
// normalized arguments. The category tiles reuse the cached navigation tree. Every section hides
// itself when there is nothing to show.

/** The most top-level category tiles the home grid shows. */
const HOME_CATEGORY_LIMIT = 10;

/** How many products the home page's newest section shows (two rows of four at `lg`). */
const HOME_NEWEST_LIMIT = 8;

/** The featured collection's slug (M4.4); the section is hidden while it doesn't exist. */
export const FEATURED_COLLECTION_SLUG = "featured-products";

/** The featured collection's first products; `null` when the collection is missing or empty. */
export async function getFeaturedCollection(): Promise<FeaturedCollectionView | null> {
  await connection();
  return getFeaturedCollectionCached();
}

async function getFeaturedCollectionCached(): Promise<FeaturedCollectionView | null> {
  "use cache";
  const data = await cachedQuery(FeaturedCollectionDocument, {
    variables: { slug: FEATURED_COLLECTION_SLUG },
    tags: [tags.collection(FEATURED_COLLECTION_SLUG), tags.products],
  });
  const collection = data.collection;
  if (collection === null) return null;
  const items = (collection.products?.edges ?? []).map((edge) => toProductCard(edge.node));
  return items.length === 0 ? null : { name: collection.name, items };
}

/** The top-level categories shown as the home tile grid; empty when there are none. */
export async function getHomeCategories(): Promise<CategoryTileView[]> {
  const tree = await getCategoryTree();
  return tree.slice(0, HOME_CATEGORY_LIMIT).map((node) => ({
    name: node.name,
    href: node.href,
    productCount: node.productCount,
    object: categoryObjectKind(node),
  }));
}

/** The newest products shown on the home page; empty when the shop has none. */
export async function getNewestProducts(): Promise<ProductCardView[]> {
  await connection();
  return getNewestProductsCached();
}

async function getNewestProductsCached(): Promise<ProductCardView[]> {
  "use cache";
  const data = await cachedQuery(ProductListingDocument, {
    variables: { first: HOME_NEWEST_LIMIT, sortBy: sortInput("newest") },
    tags: [tags.products],
  });
  if (data.products === null) throw new Error("ProductListing returned no connection");
  return data.products.edges.map((edge) => toProductCard(edge.node));
}

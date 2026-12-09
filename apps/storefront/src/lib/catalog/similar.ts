import "server-only";

import { connection } from "next/server";
import { ProductListingDocument } from "@/gql/graphql";
import { cachedQuery, tags } from "@/lib/api";
import { getCategoryCached } from "./categories";
import { sortInput } from "./listing";
import { toProductCard } from "./mappers";
import type { ProductCardView } from "./types";

// The product page's "Төстэй бараа" row (M17.6c): other products of the same category, newest
// first. It follows the `catalog/listing.ts` loader pattern — `connection()` first, then a
// `"use cache"` inner with only the two normalized arguments — and reuses the listing query, so
// there is no new GraphQL document and no codegen.

/** The row shows at most ten products (two rows of five from `lg`). */
const SIMILAR_LIMIT = 10;

/** One extra slot, because the current product may be the newest of its category. */
const SIMILAR_FETCH = SIMILAR_LIMIT + 1;

async function getSimilarProductsCached(
  categorySlug: string,
  productId: string,
): Promise<ProductCardView[]> {
  "use cache";
  const category = await getCategoryCached(categorySlug);
  if (category === null) return [];
  const data = await cachedQuery(ProductListingDocument, {
    variables: {
      first: SIMILAR_FETCH,
      sortBy: sortInput("newest"),
      where: { category: { eq: category.id } },
    },
    tags: [tags.products, tags.category(categorySlug)],
  });
  if (data.products === null) throw new Error("ProductListing returned no connection");
  return data.products.edges
    .map((edge) => toProductCard(edge.node))
    .filter((card) => card.id !== productId)
    .slice(0, SIMILAR_LIMIT);
}

/** The category's other products, at most ten, newest first; `[]` for an unknown category. */
export async function getSimilarProducts(
  categorySlug: string,
  productId: string,
): Promise<ProductCardView[]> {
  await connection();
  return getSimilarProductsCached(categorySlug, productId);
}

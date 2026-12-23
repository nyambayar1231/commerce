import type {
  CategoryBySlugQuery,
  CategoryTreeQuery,
  CollectionBySlugQuery,
  FilterOptionsQuery,
  ProductCardFragment,
  ProductListingQuery,
} from "@/gql/graphql";
import { formatMoney } from "@/lib/format";
import { toMoney } from "@/lib/money";
import { flattenCategoryTree } from "./category-nav";
import type {
  CategoryNavNode,
  CategoryView,
  CollectionView,
  FilterOptionsView,
  ListingView,
  ProductCardView,
} from "./types";

// The one place generated GraphQL types become view models (ARCHITECTURE §10.3), and the one
// place API `Money { amount }` becomes a formatted string on the server (§10.11).

const CARD_IMAGE_SIZES = { small: 256, large: 512 } as const;

/** A product as the grid shows it: one link, one image, a price string, stock as text. */
export function toProductCard(node: ProductCardFragment): ProductCardView {
  const onlyVariant = node.variants.length === 1 ? node.variants[0] : undefined;
  const prices = new Set(node.variants.map((variant) => variant.price.amount));
  return {
    id: node.id,
    name: node.name,
    href: `/products/${node.slug}`,
    image:
      node.small === null
        ? null
        : {
            src: node.small.url,
            srcSet:
              node.large === null
                ? `${node.small.url} ${CARD_IMAGE_SIZES.small}w`
                : `${node.small.url} ${CARD_IMAGE_SIZES.small}w, ${node.large.url} ${CARD_IMAGE_SIZES.large}w`,
            alt: node.small.alt ?? node.name,
          },
    price:
      node.minimalVariantPrice === null ? null : formatMoney(toMoney(node.minimalVariantPrice)),
    priceFrom: prices.size > 1,
    // Untracked stock (`quantityAvailable: null`) is available; a product with no variants has
    // nothing to sell out.
    soldOut:
      node.variants.length > 0 && node.variants.every((variant) => variant.quantityAvailable === 0),
    quickAddVariantId:
      onlyVariant !== undefined && onlyVariant.quantityAvailable !== 0 ? onlyVariant.id : null,
  };
}

/** The listing query's connection as the page's view. */
export function toListing(products: NonNullable<ProductListingQuery["products"]>): ListingView {
  return {
    items: products.edges.map((edge) => toProductCard(edge.node)),
    totalCount: products.totalCount ?? null,
    pageInfo: products.pageInfo,
  };
}

export function toCategory(category: NonNullable<CategoryBySlugQuery["category"]>): CategoryView {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    // The API lists ancestors root first, without the category itself.
    ancestors: (category.ancestors?.edges ?? []).map((edge) => ({
      name: edge.node.name,
      href: `/categories/${edge.node.slug}`,
    })),
    children: toNavList(category.children?.edges.map((edge) => edge.node) ?? []),
  };
}

/** One node of the category tree query, at any of its three levels (the deepest has no children). */
type TreeSource = {
  name: string;
  slug: string;
  products: { totalCount: number | null } | null;
  children?: { edges: { node: TreeSource }[] } | null;
};

function sortNav(nodes: CategoryNavNode[]): CategoryNavNode[] {
  return nodes.sort(
    (a, b) => b.productCount - a.productCount || a.name.localeCompare(b.name, "mn"),
  );
}

function toNavNode(node: TreeSource): CategoryNavNode | null {
  const productCount = node.products?.totalCount;
  // No published products in the subtree (or no products field): the category is not navigation.
  if (!productCount) return null;
  const children = node.children?.edges.map((edge) => toNavNode(edge.node)) ?? [];
  return {
    name: node.name,
    slug: node.slug,
    href: `/categories/${node.slug}`,
    productCount,
    children: sortNav(children.filter((child): child is CategoryNavNode => child !== null)),
  };
}

/**
 * The navigation rule, shared by the tree and a category page's children: empty categories
 * dropped, the list sorted by product count desc then name.
 */
function toNavList(nodes: TreeSource[]): CategoryNavNode[] {
  return sortNav(nodes.map(toNavNode).filter((node): node is CategoryNavNode => node !== null));
}

/**
 * The published category tree as navigation (ARCHITECTURE §10.3, §10.7): empty categories dropped,
 * every level sorted by product count desc then name, each node with its link and product count.
 */
export function toCategoryTree(data: CategoryTreeQuery): CategoryNavNode[] {
  return toNavList(data.categories?.edges.map((edge) => edge.node) ?? []);
}

export function toCollection(
  collection: NonNullable<CollectionBySlugQuery["collection"]>,
): CollectionView {
  return { id: collection.id, name: collection.name, slug: collection.slug };
}

/**
 * The filter bar's options: the published category tree flattened depth-first (nothing empty, the
 * tree's order and indentation) and the collections from the options query.
 */
export function toFilterOptions(
  tree: CategoryNavNode[],
  data: FilterOptionsQuery,
): FilterOptionsView {
  return {
    categories: flattenCategoryTree(tree),
    collections: data.collections?.edges.map((edge) => edge.node) ?? [],
  };
}

import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductListingDocument } from "@/gql/graphql";
import type { CategoryNavNode } from "@/lib/catalog/types";

vi.mock("next/server", () => ({ connection: async () => undefined }));
const cachedQuery = vi.fn();
vi.mock("@/lib/api", () => ({
  cachedQuery: (...args: unknown[]) => cachedQuery(...args),
  tags: {
    products: "products",
    collection: (slug: string) => `collection:${slug}`,
  },
}));
const getCategoryTree = vi.fn();
vi.mock("@/lib/catalog/categories", () => ({
  getCategoryTree: () => getCategoryTree(),
  getCategoryCached: vi.fn(),
}));

const { getFeaturedCollection, getNewestProducts, getHomeCategories, FEATURED_COLLECTION_SLUG } =
  await import("./home");

// The home islands' hiding rules: the featured section is null while the `featured-products`
// collection is missing or empty; the newest section is the listing's first eight products,
// newest first; the tiles are the top level of the published category tree.

function cardNode(id: string, name: string) {
  return {
    id,
    name,
    slug: `slug-${id}`,
    category: null,
    small: null,
    large: null,
    minimalVariantPrice: { amount: 1000, currency: "MNT" },
    variants: [],
  };
}

beforeEach(() => {
  cachedQuery.mockReset();
  getCategoryTree.mockReset();
});

describe("getFeaturedCollection", () => {
  it("is null while the collection doesn't exist", async () => {
    cachedQuery.mockResolvedValue({ collection: null });
    expect(await getFeaturedCollection()).toBeNull();
    expect(cachedQuery).toHaveBeenCalledWith(expect.anything(), {
      variables: { slug: FEATURED_COLLECTION_SLUG },
      tags: [`collection:${FEATURED_COLLECTION_SLUG}`, "products"],
    });
  });

  it("is null when the collection has no products", async () => {
    cachedQuery.mockResolvedValue({
      collection: { name: "Онцлох", products: { edges: [] } },
    });
    expect(await getFeaturedCollection()).toBeNull();
  });

  it("maps the collection's products as cards", async () => {
    cachedQuery.mockResolvedValue({
      collection: { name: "Онцлох", products: { edges: [{ node: cardNode("p1", "Шарф") }] } },
    });
    const featured = await getFeaturedCollection();
    expect(featured).toEqual({
      name: "Онцлох",
      items: [expect.objectContaining({ id: "p1", name: "Шарф", href: "/products/slug-p1" })],
    });
  });
});

describe("getNewestProducts", () => {
  it("asks the listing for the first eight products, newest first, tagged as products", async () => {
    cachedQuery.mockResolvedValue({ products: { edges: [] } });

    expect(await getNewestProducts()).toEqual([]);
    expect(cachedQuery).toHaveBeenCalledWith(ProductListingDocument, {
      variables: { first: 8, sortBy: { field: "CREATED_AT", direction: "DESC" } },
      tags: ["products"],
    });
  });

  it("maps the listing's edges to cards", async () => {
    cachedQuery.mockResolvedValue({
      products: { edges: [{ node: cardNode("p2", "Шарф") }, { node: cardNode("p3", "Малгай") }] },
    });
    expect(await getNewestProducts()).toEqual([
      expect.objectContaining({ id: "p2", name: "Шарф", href: "/products/slug-p2" }),
      expect.objectContaining({ id: "p3", name: "Малгай", href: "/products/slug-p3" }),
    ]);
  });
});

function navNode(name: string, slug: string, productCount: number): CategoryNavNode {
  return { name, slug, href: `/categories/${slug}`, productCount, children: [] };
}

describe("getHomeCategories", () => {
  it("maps the tree's top level to name, href and product count", async () => {
    getCategoryTree.mockResolvedValue([
      navNode("Гоо сайхан", "goo-saihan", 18),
      navNode("Гэр ахуй", "ger-akhui", 5),
    ]);
    expect(await getHomeCategories()).toEqual([
      { name: "Гоо сайхан", href: "/categories/goo-saihan", productCount: 18, object: null },
      { name: "Гэр ахуй", href: "/categories/ger-akhui", productCount: 5, object: "cooker" },
    ]);
  });

  it("caps the grid at ten categories", async () => {
    getCategoryTree.mockResolvedValue(
      Array.from({ length: 15 }, (_, index) =>
        navNode(`Ангилал ${index + 1}`, `angilal-${index + 1}`, 15 - index),
      ),
    );
    const tiles = await getHomeCategories();
    expect(tiles).toHaveLength(10);
    expect(tiles[9]?.href).toBe("/categories/angilal-10");
  });

  it("returns an empty grid for an empty tree", async () => {
    getCategoryTree.mockResolvedValue([]);
    expect(await getHomeCategories()).toEqual([]);
  });
});

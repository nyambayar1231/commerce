import { describe, expect, it } from "vitest";
import type {
  CategoryBySlugQuery,
  CategoryTreeQuery,
  FilterOptionsQuery,
  ProductCardFragment,
  ProductListingQuery,
} from "@/gql/graphql";
import { toCategory, toCategoryTree, toFilterOptions, toListing, toProductCard } from "./mappers";
import type { CategoryNavNode } from "./types";

// The card mapper (ARCHITECTURE §10.3): generated GraphQL in, view models out, money formatted
// on the server. Tracked and untracked variants, price ranges, images and their fallbacks.

function cardNode(overrides: Partial<ProductCardFragment> = {}): ProductCardFragment {
  return {
    id: "UHJvZHVjdDox",
    name: "Ноолуур шарф",
    slug: "nooluur-sharf",
    small: null,
    large: null,
    minimalVariantPrice: null,
    variants: [],
    ...overrides,
  };
}

describe("toProductCard", () => {
  it("maps the names and link", () => {
    const card = toProductCard(
      cardNode({
        minimalVariantPrice: { amount: 25000, currency: "MNT" },
      }),
    );
    expect(card).toMatchObject({
      id: "UHJvZHVjdDox",
      name: "Ноолуур шарф",
      href: "/products/nooluur-sharf",
      price: "25,000₮",
    });
  });

  it("has no price when the product has no variant price", () => {
    expect(toProductCard(cardNode()).price).toBeNull();
    expect(toProductCard(cardNode()).priceFrom).toBe(false);
  });

  it("marks a starting price when the variants' prices differ", () => {
    const same = cardNode({
      minimalVariantPrice: { amount: 1000, currency: "MNT" },
      variants: [
        { id: "v1", price: { amount: 1000 }, quantityAvailable: 5 },
        { id: "v2", price: { amount: 1000 }, quantityAvailable: 5 },
      ],
    });
    const differ = cardNode({
      minimalVariantPrice: { amount: 1000, currency: "MNT" },
      variants: [
        { id: "v1", price: { amount: 1000 }, quantityAvailable: 5 },
        { id: "v2", price: { amount: 2000 }, quantityAvailable: 5 },
      ],
    });
    expect(toProductCard(same).priceFrom).toBe(false);
    expect(toProductCard(differ).priceFrom).toBe(true);
  });

  it("is sold out only when every variant is tracked and empty", () => {
    const soldOut = cardNode({
      minimalVariantPrice: { amount: 1000, currency: "MNT" },
      variants: [
        { id: "v1", price: { amount: 1000 }, quantityAvailable: 0 },
        { id: "v2", price: { amount: 2000 }, quantityAvailable: 0 },
      ],
    });
    expect(toProductCard(soldOut).soldOut).toBe(true);

    // A null quantity means the stock is not tracked, so the variant is available.
    const untracked = cardNode({
      minimalVariantPrice: { amount: 1000, currency: "MNT" },
      variants: [{ id: "v1", price: { amount: 1000 }, quantityAvailable: null }],
    });
    expect(toProductCard(untracked).soldOut).toBe(false);

    const partlyInStock = cardNode({
      minimalVariantPrice: { amount: 1000, currency: "MNT" },
      variants: [
        { id: "v1", price: { amount: 1000 }, quantityAvailable: 0 },
        { id: "v2", price: { amount: 2000 }, quantityAvailable: 3 },
      ],
    });
    expect(toProductCard(partlyInStock).soldOut).toBe(false);

    expect(toProductCard(cardNode()).soldOut).toBe(false);
  });

  it("offers quick add only for a single variant that is not sold out", () => {
    const one = (quantityAvailable: number | null) =>
      cardNode({ variants: [{ id: "v1", price: { amount: 1000 }, quantityAvailable }] });
    expect(toProductCard(one(5)).quickAddVariantId).toBe("v1");
    // Untracked stock (null) is available.
    expect(toProductCard(one(null)).quickAddVariantId).toBe("v1");
    expect(toProductCard(one(0)).quickAddVariantId).toBeNull();
    // Several variants: the shopper chooses on the product page.
    const several = cardNode({
      variants: [
        { id: "v1", price: { amount: 1000 }, quantityAvailable: 5 },
        { id: "v2", price: { amount: 1000 }, quantityAvailable: 5 },
      ],
    });
    expect(toProductCard(several).quickAddVariantId).toBeNull();
    expect(toProductCard(cardNode()).quickAddVariantId).toBeNull();
  });

  it("builds the image srcSet from the two thumbnails and falls back to the name for alt", () => {
    const card = toProductCard(
      cardNode({
        small: { url: "https://img/256.webp", alt: null },
        large: { url: "https://img/512.webp" },
      }),
    );
    expect(card.image).toEqual({
      src: "https://img/256.webp",
      srcSet: "https://img/256.webp 256w, https://img/512.webp 512w",
      alt: "Ноолуур шарф",
    });
  });

  it("keeps the media's alt text", () => {
    const card = toProductCard(
      cardNode({ small: { url: "https://img/256.webp", alt: "Цагаан шарф" } }),
    );
    expect(card.image?.alt).toBe("Цагаан шарф");
  });

  it("has no image without a thumbnail", () => {
    expect(toProductCard(cardNode({ large: { url: "https://img/512.webp" } })).image).toBeNull();
  });
});

describe("toListing", () => {
  it("maps the connection: cards, the total, the cursor window", () => {
    const products = {
      totalCount: 30,
      edges: [
        { cursor: "c1", node: cardNode({ id: "p1" }) },
        { cursor: "c2", node: cardNode({ id: "p2" }) },
      ],
      pageInfo: {
        hasNextPage: true,
        hasPreviousPage: false,
        startCursor: "c1",
        endCursor: "c2",
      },
    } as unknown as NonNullable<ProductListingQuery["products"]>;
    const listing = toListing(products);
    expect(listing.items).toHaveLength(2);
    expect(listing.items[1]?.id).toBe("p2");
    expect(listing.totalCount).toBe(30);
    expect(listing.pageInfo).toEqual({
      hasNextPage: true,
      hasPreviousPage: false,
      startCursor: "c1",
      endCursor: "c2",
    });
  });
});

function nav(
  name: string,
  slug: string,
  productCount: number,
  children: CategoryNavNode[] = [],
): CategoryNavNode {
  return { name, slug, href: `/categories/${slug}`, productCount, children };
}

describe("toFilterOptions", () => {
  it("flattens the category tree in tree order, with levels, and maps the collections", () => {
    const tree = [
      nav("Гэр ахуй", "ger-akhui", 12, [
        nav("Гал тогоо", "gal-togoo", 9, [nav("Хутга", "hutga", 3)]),
        nav("Угаалгын өрөө", "ugaalgyn-uruu", 5),
      ]),
      nav("Гутал", "gutal", 4),
    ];
    const data = {
      collections: { edges: [{ node: { name: "Шинэ бараа", slug: "shine-baraa" } }] },
    } as unknown as FilterOptionsQuery;
    expect(toFilterOptions(tree, data)).toEqual({
      categories: [
        { name: "Гэр ахуй", slug: "ger-akhui", level: 0 },
        { name: "Гал тогоо", slug: "gal-togoo", level: 1 },
        { name: "Хутга", slug: "hutga", level: 2 },
        { name: "Угаалгын өрөө", slug: "ugaalgyn-uruu", level: 1 },
        { name: "Гутал", slug: "gutal", level: 0 },
      ],
      collections: [{ name: "Шинэ бараа", slug: "shine-baraa" }],
    });
  });

  it("has no collections without a connection", () => {
    expect(toFilterOptions([], { collections: null } as unknown as FilterOptionsQuery)).toEqual({
      categories: [],
      collections: [],
    });
  });
});

// The navigation tree (ARCHITECTURE §10.3, §10.7): three levels of `CategoryTreeQuery` in, a
// sorted tree of view models out, with empty categories dropped.

type TreeNode = {
  name: string;
  slug: string;
  products: { totalCount: number | null } | null;
  children: { edges: { node: TreeNode }[] } | null;
};

function treeNode(
  name: string,
  slug: string,
  productCount: number | null,
  children: TreeNode[] = [],
): TreeNode {
  return {
    name,
    slug,
    products: productCount === null ? null : { totalCount: productCount },
    children: children.length > 0 ? { edges: children.map((node) => ({ node })) } : null,
  };
}

function tree(...nodes: TreeNode[]): CategoryTreeQuery {
  return { categories: { edges: nodes.map((node) => ({ node })) } };
}

describe("toCategoryTree", () => {
  it("maps names, links and product counts, recursively", () => {
    const nodes = toCategoryTree(
      tree(treeNode("Гэр ахуй", "ger-akhui", 12, [treeNode("Гал тогоо", "gal-togoo", 7)])),
    );
    expect(nodes).toHaveLength(1);
    expect(nodes[0]).toMatchObject({
      name: "Гэр ахуй",
      slug: "ger-akhui",
      href: "/categories/ger-akhui",
      productCount: 12,
    });
    expect(nodes[0]?.children).toEqual([
      {
        name: "Гал тогоо",
        slug: "gal-togoo",
        href: "/categories/gal-togoo",
        productCount: 7,
        children: [],
      },
    ]);
  });

  it("drops a zero-count node with its whole subtree", () => {
    const nodes = toCategoryTree(
      tree(
        treeNode("Гэр ахуй", "ger-akhui", 5, [
          treeNode("Хоосон", "khooson", 0, [treeNode("Дотор нь", "dotor-n", 3)]),
          treeNode("Гал тогоо", "gal-togoo", 2),
        ]),
        treeNode("Аялал", "ayalal", 0),
      ),
    );
    expect(nodes.map((node) => node.slug)).toEqual(["ger-akhui"]);
    expect(nodes[0]?.children.map((node) => node.slug)).toEqual(["gal-togoo"]);
  });

  it("drops a node whose products connection is null", () => {
    expect(toCategoryTree(tree(treeNode("Аялал", "ayalal", null)))).toEqual([]);
  });

  it("sorts each level by count desc, then by name", () => {
    const nodes = toCategoryTree(
      tree(
        treeNode("Аялал", "ayalal", 2),
        treeNode("Цахилгаан хэрэгсэл", "tsakhilgaan", 9, [
          treeNode("Баруун", "baruun", 4),
          treeNode("Аялал", "ayalal-2", 4),
          treeNode("Гал тогоо", "gal-togoo", 8),
        ]),
        treeNode("Гэр ахуй", "ger-akhui", 5),
      ),
    );
    expect(nodes.map((node) => node.slug)).toEqual(["tsakhilgaan", "ger-akhui", "ayalal"]);
    expect(nodes[0]?.children.map((node) => node.slug)).toEqual([
      "gal-togoo",
      "ayalal-2",
      "baruun",
    ]);
  });

  it("returns an empty tree when categories is null", () => {
    expect(toCategoryTree({ categories: null })).toEqual([]);
  });

  it("gives a third-level node without a children field an empty children list", () => {
    const nodes = toCategoryTree(
      tree(
        treeNode("Цахилгаан хэрэгсэл", "tsakhilgaan", 3, [
          treeNode("Гал тогооны цахилгаан хэрэгсэл", "gal-togoo", 3, [
            treeNode("Хөргөгч", "khorgogch", 2),
          ]),
        ]),
      ),
    );
    expect(nodes[0]?.children[0]?.children).toEqual([
      {
        name: "Хөргөгч",
        slug: "khorgogch",
        href: "/categories/khorgogch",
        productCount: 2,
        children: [],
      },
    ]);
  });
});

// A category page's ancestors and children: the trail root first, the children under the tree's
// navigation rule.

function categoryNode(overrides: Record<string, unknown> = {}) {
  return {
    id: "cat-1",
    name: "Гал тогоо",
    slug: "gal-togoo",
    ancestors: null,
    children: null,
    ...overrides,
  } as unknown as NonNullable<CategoryBySlugQuery["category"]>;
}

describe("toCategory", () => {
  it("maps ancestors to links in API order", () => {
    const view = toCategory(
      categoryNode({
        ancestors: {
          edges: [
            { node: { name: "Гэр ахуй", slug: "ger-akhui" } },
            { node: { name: "Гал тогооны хэрэгсэл", slug: "gal-togoo-tsakhilgaan" } },
          ],
        },
      }),
    );
    expect(view.ancestors).toEqual([
      { name: "Гэр ахуй", href: "/categories/ger-akhui" },
      { name: "Гал тогооны хэрэгсэл", href: "/categories/gal-togoo-tsakhilgaan" },
    ]);
  });

  it("drops and sorts the children like the tree", () => {
    const view = toCategory(
      categoryNode({
        ancestors: { edges: [{ node: { name: "Гэр ахуй", slug: "ger-akhui" } }] },
        children: {
          edges: [
            { node: treeNode("Аялал", "ayalal", 2) },
            { node: treeNode("Хоосон", "khooson", 0) },
            { node: treeNode("Гал тогоо", "gal-togoo", 8) },
            { node: treeNode("Цэвэрлэгээ", "tseverlegee", 2) },
          ],
        },
      }),
    );
    expect(view.children.map((node) => node.slug)).toEqual(["gal-togoo", "ayalal", "tseverlegee"]);
    expect(view.children[0]).toEqual({
      name: "Гал тогоо",
      slug: "gal-togoo",
      href: "/categories/gal-togoo",
      productCount: 8,
      children: [],
    });
  });

  it("gives empty lists for a category without ancestors or children", () => {
    const view = toCategory(categoryNode());
    expect(view.ancestors).toEqual([]);
    expect(view.children).toEqual([]);
  });
});

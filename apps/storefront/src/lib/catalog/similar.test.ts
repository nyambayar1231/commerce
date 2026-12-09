import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductListingDocument } from "@/gql/graphql";

vi.mock("next/server", () => ({ connection: async () => undefined }));
const cachedQuery = vi.fn();
vi.mock("@/lib/api", () => ({
  cachedQuery: (...args: unknown[]) => cachedQuery(...args),
  tags: {
    products: "products",
    category: (slug: string) => `category:${slug}`,
  },
}));
const getCategoryCached = vi.fn();
vi.mock("@/lib/catalog/categories", () => ({
  getCategoryCached: (slug: string) => getCategoryCached(slug),
}));

const { getSimilarProducts } = await import("./similar");

// "Төстэй бараа" (M17.6c): the product page's row asks the listing for one more than it shows,
// drops the product itself and caps the row at ten; an unknown category is an empty row.

function cardNode(id: string) {
  return {
    id,
    name: `Бараа ${id}`,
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
  getCategoryCached.mockReset();
});

describe("getSimilarProducts", () => {
  it("queries the listing with the category's id, first 11, newest, both tags", async () => {
    getCategoryCached.mockResolvedValue({ id: "cat1" });
    cachedQuery.mockResolvedValue({ products: { edges: [] } });

    expect(await getSimilarProducts("gutal", "p1")).toEqual([]);
    expect(getCategoryCached).toHaveBeenCalledWith("gutal");
    expect(cachedQuery).toHaveBeenCalledWith(ProductListingDocument, {
      variables: {
        first: 11,
        sortBy: { field: "CREATED_AT", direction: "DESC" },
        where: { category: { eq: "cat1" } },
      },
      tags: ["products", "category:gutal"],
    });
  });

  it("leaves out the current product", async () => {
    getCategoryCached.mockResolvedValue({ id: "cat1" });
    cachedQuery.mockResolvedValue({
      products: { edges: [{ node: cardNode("p1") }, { node: cardNode("p2") }] },
    });

    const items = await getSimilarProducts("gutal", "p1");
    expect(items.map((item) => item.id)).toEqual(["p2"]);
  });

  it("caps the row at ten products", async () => {
    getCategoryCached.mockResolvedValue({ id: "cat1" });
    cachedQuery.mockResolvedValue({
      products: {
        edges: Array.from({ length: 12 }, (_, index) => ({
          node: cardNode(`p${index + 1}`),
        })),
      },
    });

    const items = await getSimilarProducts("gutal", "p1");
    expect(items).toHaveLength(10);
    expect(items.at(-1)?.id).toBe("p11");
  });

  it("returns an empty row for an unknown category, without querying products", async () => {
    getCategoryCached.mockResolvedValue(null);

    expect(await getSimilarProducts("unknown", "p1")).toEqual([]);
    expect(cachedQuery).not.toHaveBeenCalled();
  });
});

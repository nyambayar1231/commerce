// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AddToCartAction } from "@/lib/cart/types";
import type { FilterBarView, ListingView } from "@/lib/catalog/types";

vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ href, children, ...rest }: { href: string; children: ReactNode }) =>
      createElement("a", { href, ...rest }, children),
    useLinkStatus: () => ({ pending: false }),
  };
});
vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string, values?: Record<string, string>) => {
    if (ns === "plp") {
      if (key === "resultsHeading") return "Бүтээгдэхүүн";
      if (key === "productCount") return `${values?.count} бүтээгдэхүүн`;
      if (key === "priceFrom") return `${values?.price}-өөс`;
      if (key === "soldOut") return "Дууссан";
      if (key === "quickAdd") return "Сагсанд хийх";
      if (key === "quickAddLabel") return `${values?.name}-г сагсанд хийх`;
      if (key === "chooseVariant") return "Хувилбар сонгох";
    }
    if (ns === "pdp" && key === "noImage") return "Зураг байхгүй";
    return `${ns}.${key}`;
  },
}));
const add = vi.fn();
vi.mock("@/ui/components/cart/use-add-to-cart", () => ({
  useAddToCart: () => ({ add, pending: false, error: null }),
}));

const { PlpResults } = await import("./plp-results");

// A listing's results area: the filter bar, the products, the pagination — and a visually hidden
// h2 above the grid so the cards' h3 sit under it (system.md §2: one h1 per page).

const addAction = (async () => ({ status: "success" })) as unknown as AddToCartAction;

const filterView: FilterBarView = {
  groups: [
    {
      id: "category",
      count: 0,
      choices: [{ key: "all", kind: "all", href: "/products", selected: true }],
    },
    {
      id: "collection",
      count: 0,
      choices: [{ key: "all", kind: "all", href: "/products", selected: true }],
    },
    {
      id: "price",
      count: 0,
      choices: [{ key: "all", kind: "all", href: "/products", selected: true }],
    },
  ],
  sortChoices: [{ sort: "newest", href: "/products", selected: true }],
  key: "products|newest",
};

const listing: ListingView = {
  items: [
    {
      id: "p1",
      name: "Ноолуур шарф",
      href: "/products/nooluur-sharf",
      image: null,
      price: "5,000₮",
      priceFrom: false,
      soldOut: false,
      quickAddVariantId: "v1",
    },
  ],
  totalCount: 1,
  pageInfo: {
    hasNextPage: false,
    hasPreviousPage: false,
    startCursor: null,
    endCursor: null,
  },
};

afterEach(() => {
  cleanup();
  add.mockReset();
});

describe("PlpResults", () => {
  it("puts a visually hidden h2 above the grid, so the cards' h3 follow it", () => {
    render(
      <PlpResults
        params={{ sort: "newest" }}
        filterView={filterView}
        listing={listing}
        clearHref="/products"
        previousHref={null}
        nextHref={null}
        addAction={addAction}
      />,
    );

    const heading = screen.getByRole("heading", { level: 2, name: "Бүтээгдэхүүн" });
    expect(heading.className).toContain("sr-only");
    const grid = screen.getByTestId("ProductList");
    expect(heading.compareDocumentPosition(grid)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.getByRole("heading", { level: 3, name: "Ноолуур шарф" })).toBeTruthy();
  });
});

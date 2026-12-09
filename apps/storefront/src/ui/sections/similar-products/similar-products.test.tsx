// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ProductCardView } from "@/lib/catalog/types";

// The card itself is tested elsewhere; here it only proves the items and the no-action switch
// reach it.
vi.mock("@/ui/components/plp/product-card", async () => {
  const { createElement } = await import("react");
  return {
    ProductCard: ({ product, showAction }: { product: ProductCardView; showAction?: boolean }) =>
      createElement("article", { "data-show-action": String(showAction) }, product.name),
  };
});

const { SimilarProducts } = await import("./similar-products");

// The product page's "Төстэй бараа" row (M17.6c): a labelled section, one buttonless card per
// item, and nothing at all for an empty list.

function card(id: string, name: string): ProductCardView {
  return {
    id,
    name,
    href: `/products/${id}`,
    image: null,
    price: "10,000₮",
    priceFrom: false,
    soldOut: false,
    quickAddVariantId: null,
  };
}

afterEach(() => {
  cleanup();
});

describe("SimilarProducts", () => {
  it("labels the section with its heading", () => {
    render(<SimilarProducts heading="Төстэй бараа" items={[card("p1", "Шарф")]} />);

    const heading = screen.getByRole("heading", { level: 2, name: "Төстэй бараа" });
    expect(heading.id).toBe("similar-products-heading");
    expect(heading.closest("section")?.getAttribute("aria-labelledby")).toBe(
      "similar-products-heading",
    );
  });

  it("renders one card per item, without an action", () => {
    render(
      <SimilarProducts heading="Төстэй бараа" items={[card("p1", "Шарф"), card("p2", "Малгай")]} />,
    );

    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(2);
    expect(cards.map((node) => node.textContent)).toEqual(["Шарф", "Малгай"]);
    for (const node of cards) expect(node.getAttribute("data-show-action")).toBe("false");
  });

  it("renders nothing for an empty list", () => {
    const { container } = render(<SimilarProducts heading="Төстэй бараа" items={[]} />);
    expect(container.innerHTML).toBe("");
  });
});

// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AddToCartAction } from "@/lib/cart/types";
import type { ProductCardView } from "@/lib/catalog/types";

vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ href, children, ...rest }: { href: string; children: ReactNode }) =>
      createElement("a", { href, ...rest }, children),
  };
});
vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string, values?: Record<string, string>) => {
    if (key === "viewAll") return "Бүгдийг үзэх";
    if (key === "viewAllScope") return `${values?.label}:`;
    return `${ns}.${key}`;
  },
}));
// The grid is Paper's own component, tested elsewhere; here it only proves the items arrive.
vi.mock("@/ui/components/plp/product-grid", async () => {
  const { createElement } = await import("react");
  return {
    ProductGrid: ({ items }: { items: ProductCardView[] }) =>
      createElement(
        "ul",
        null,
        items.map((item) => createElement("li", { key: item.id }, item.name)),
      ),
  };
});

const { ProductSection, ProductSectionSkeleton } = await import("./product-section");

// The one product section the home page uses twice (M17.4b): the heading names it for assistive
// tech, the "view all" link's accessible name says which section it belongs to, and the items
// reach the grid.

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

const items = [card("p1", "Шарф"), card("p2", "Малгай")];
const addAction = (async () => ({ status: "success" })) as unknown as AddToCartAction;

afterEach(() => {
  cleanup();
});

describe("ProductSection", () => {
  it("labels the section with its heading", () => {
    render(
      <ProductSection
        headingId="home-featured-heading"
        heading="Өдөр тутмын хэрэгцээ"
        items={items}
        viewAllHref="/collections/featured-products"
        addAction={addAction}
      />,
    );

    const heading = screen.getByRole("heading", { level: 2, name: "Өдөр тутмын хэрэгцээ" });
    expect(heading.id).toBe("home-featured-heading");
    expect(heading.closest("section")?.getAttribute("aria-labelledby")).toBe(heading.id);
  });

  it("links to the section's page, named by the heading, with the one visible label", () => {
    render(
      <ProductSection
        headingId="home-featured-heading"
        heading="Өдөр тутмын хэрэгцээ"
        items={items}
        viewAllHref="/collections/featured-products"
        addAction={addAction}
      />,
    );

    const link = screen.getByRole("link", { name: "Өдөр тутмын хэрэгцээ: Бүгдийг үзэх" });
    expect(link.getAttribute("href")).toBe("/collections/featured-products");
    expect(link.querySelector(".sr-only")?.textContent).toBe("Өдөр тутмын хэрэгцээ:");
    expect(link.textContent?.endsWith("Бүгдийг үзэх")).toBe(true);
  });

  it("passes the items to the grid", () => {
    render(
      <ProductSection
        headingId="home-newest-heading"
        heading="Шинэ бараа"
        items={items}
        viewAllHref="/products"
        addAction={addAction}
      />,
    );

    expect(screen.getByText("Шарф")).toBeTruthy();
    expect(screen.getByText("Малгай")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Шинэ бараа: Бүгдийг үзэх" }).getAttribute("href"),
    ).toBe("/products");
  });
});

describe("ProductSectionSkeleton", () => {
  it("is hidden from assistive tech and reserves the ten card cells", () => {
    render(<ProductSectionSkeleton />);

    expect(document.querySelector("section[aria-hidden='true']")).not.toBeNull();
    expect(document.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
    expect(screen.getByTestId("ProductListSkeleton").children).toHaveLength(10);
  });
});

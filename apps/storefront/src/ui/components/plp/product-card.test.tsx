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
    useLinkStatus: () => ({ pending: false }),
  };
});
vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string, values?: Record<string, string>) => {
    if (ns === "pdp" && key === "noImage") return "Зураг байхгүй";
    if (ns === "plp") {
      if (key === "priceFrom") return `${values?.price}-өөс`;
      if (key === "soldOut") return "Дууссан";
      if (key === "quickAdd") return "Сагсанд хийх";
      if (key === "quickAddLabel") return `${values?.name}-г сагсанд хийх`;
      if (key === "quickAdding") return "Нэмж байна…";
      if (key === "chooseVariant") return "Хувилбар сонгох";
    }
    return `${ns}.${key}`;
  },
}));
const add = vi.fn();
vi.mock("@/ui/components/cart/use-add-to-cart", () => ({
  useAddToCart: () => ({ add, pending: false, error: null }),
}));

const { ProductCard } = await import("./product-card");

// The product card, direction A "price first" (system.md §6, anti-patterns #3): the square well
// with the photo or "Зураг байхгүй", the price as the largest text above the name in one link,
// and exactly one full-width button: quick add, choose a variant, or a disabled "Дууссан".

const addAction = (async () => ({ status: "success" })) as unknown as AddToCartAction;

function product(overrides: Partial<ProductCardView> = {}): ProductCardView {
  return {
    id: "p1",
    name: "Ноолуур шарф",
    href: "/products/nooluur-sharf",
    image: null,
    price: "5,000₮",
    priceFrom: false,
    soldOut: false,
    quickAddVariantId: "v1",
    ...overrides,
  };
}

afterEach(() => {
  cleanup();
  add.mockReset();
});

describe("ProductCard", () => {
  it("shows the photo in the square well", () => {
    render(
      <ProductCard
        product={product({
          image: { src: "https://img/256.webp", srcSet: "https://img/256.webp 256w", alt: "Шарф" },
        })}
        addAction={addAction}
      />,
    );

    const img = document.querySelector("img");
    expect(img?.getAttribute("src")).toBe("https://img/256.webp");
    expect(img?.getAttribute("class")).toContain("object-contain");
    expect(screen.queryByText("Зураг байхгүй")).toBeNull();
  });

  it("says there is no photo beside a drawing hidden from assistive tech", () => {
    render(<ProductCard product={product()} addAction={addAction} />);

    expect(screen.getByText("Зураг байхгүй")).toBeTruthy();
    expect(document.querySelector("img")?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("names the product link with the price first, then the name", () => {
    render(<ProductCard product={product()} addAction={addAction} />);

    const link = screen.getByRole("link", { name: /5,000₮/ });
    const name = link.getAttribute("aria-label") ?? link.textContent ?? "";
    expect(name.indexOf("5,000₮")).toBeLessThan(name.indexOf("Ноолуур шарф"));
  });

  it("reads a starting price as '30,000₮-өөс'", () => {
    render(
      <ProductCard
        product={product({ price: "30,000₮", priceFrom: true, quickAddVariantId: null })}
        addAction={addAction}
      />,
    );

    expect(screen.getByText("30,000₮-өөс")).toBeTruthy();
  });

  it("quick-adds a single in-stock variant with its one quiet button", () => {
    render(<ProductCard product={product()} addAction={addAction} />);

    const button = screen.getByRole("button", { name: "Ноолуур шарф-г сагсанд хийх" });
    expect(button.textContent).toBe("Сагсанд хийх");
    expect(button.getAttribute("data-variant")).toBe("secondary");
    button.click();
    expect(add).toHaveBeenCalledWith("v1");
  });

  it("links to the product page to choose a variant when there are several", () => {
    render(<ProductCard product={product({ quickAddVariantId: null })} addAction={addAction} />);

    const link = screen.getByRole("link", { name: "Ноолуур шарф: Хувилбар сонгох" });
    expect(link.getAttribute("href")).toBe("/products/nooluur-sharf");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows only a disabled 'Дууссан' button when sold out", () => {
    render(
      <ProductCard
        product={product({ soldOut: true, quickAddVariantId: null })}
        addAction={addAction}
      />,
    );

    const button = screen.getByRole("button", { name: "Дууссан" });
    expect(button.hasAttribute("disabled")).toBe(true);
    expect(screen.queryByRole("button", { name: "Сагсанд хийх" })).toBeNull();
    expect(screen.queryByRole("link", { name: /Хувилбар сонгох/ })).toBeNull();
  });

  it("renders no button and no choose link when showAction is false", () => {
    render(<ProductCard product={product()} showAction={false} />);

    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link", { name: /Хувилбар сонгох/ })).toBeNull();
    expect(screen.getByRole("link", { name: /5,000₮/ }).getAttribute("href")).toBe(
      "/products/nooluur-sharf",
    );
  });

  it("says 'Дууссан' as text under the name when sold out and showAction is false", () => {
    render(
      <ProductCard
        product={product({ soldOut: true, quickAddVariantId: null })}
        showAction={false}
      />,
    );

    expect(screen.getByText("Дууссан")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("never uppercases a label (Cyrillic stays in sentence case)", () => {
    const { container } = render(
      <ProductCard
        product={product({ priceFrom: true, price: "30,000₮" })}
        addAction={addAction}
      />,
    );

    expect(container.innerHTML).not.toContain("uppercase");
  });
});

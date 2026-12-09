// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { VariantStock, VariantView } from "@/lib/catalog/types";

vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ href, children, ...rest }: { href: string; children: ReactNode }) =>
      createElement("a", { href, ...rest }, children),
  };
});
vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => {
    if (key === "variantsLabel") return "Хувилбар";
    if (key === "outOfStock") return "Дууссан";
    return key;
  },
}));

const { NonMatrixBuyBox } = await import("./non-matrix-buy-box");

// The variant chips (M17.6a): green marks the selection (never a black fill), and a sold-out
// chip is struck through at full contrast.

afterEach(cleanup);

function variant(id: string, name: string, stock: VariantStock): VariantView {
  return {
    id,
    name,
    sku: null,
    price: "45,000₮",
    priceAmount: 45000,
    stock,
    quantity: null,
    mediaIds: [],
  };
}

const variants = [variant("v1", "Улаан", "inStock"), variant("v2", "Цэнхэр", "outOfStock")];

describe("NonMatrixBuyBox", () => {
  it("marks the selected chip with a green outline, not a black fill", () => {
    render(<NonMatrixBuyBox variants={variants} selectedVariantId="v1" productSlug="demo-boots" />);
    const chip = screen.getByRole("radio", { name: "Улаан" });
    expect(chip.getAttribute("aria-checked")).toBe("true");
    expect(chip.className).toContain("border-primary");
    expect(chip.className).not.toContain("bg-foreground");
  });

  it("strikes through a sold-out chip without fading it", () => {
    render(<NonMatrixBuyBox variants={variants} selectedVariantId="v1" productSlug="demo-boots" />);
    const soldOut = screen.getByRole("radio", { name: "Цэнхэр, Дууссан" });
    expect(soldOut.className).toContain("line-through");
    expect(soldOut.className).not.toContain("opacity-60");
  });
});

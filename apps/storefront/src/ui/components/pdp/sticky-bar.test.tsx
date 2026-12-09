// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AddToCartState } from "./add-to-cart";

vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string) => {
    if (ns === "pdp") {
      if (key === "selectVariant") return "Хувилбар сонгоно уу";
      if (key === "outOfStock") return "Дууссан";
      if (key === "addToCart") return "Сагсанд хийх";
      if (key === "adding") return "Нэмж байна…";
    }
    return `${ns}.${key}`;
  },
}));
vi.mock("@/ui/components/cart/use-add-to-cart", () => ({
  useAddToCart: () => ({ add: () => {}, pending: false, error: null }),
}));

const { BuyBar } = await import("./sticky-bar");

// The phone buy bar (M17.6b): the price and the add-to-cart button at once, in the tab bar's box,
// with no scroll threshold and no product name.

const addAction = async () => ({ status: "success" as const });

afterEach(cleanup);

function renderBar(state: AddToCartState, variantId: string | null = "v1") {
  return render(
    <BuyBar price="45,000₮" buttonState={state} variantId={variantId} addAction={addAction} />,
  );
}

describe("BuyBar", () => {
  it("shows the price and the button at once, without a product name", () => {
    const { container } = renderBar("ready");
    expect(screen.getByText("45,000₮")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Сагсанд хийх" })).toBeTruthy();
    // The bar's whole text: the price and the label, nothing else (no name, no grey price).
    expect(container.textContent).toBe("45,000₮Сагсанд хийх");
    // Always visible: no slide-in transform from a scroll threshold.
    const bar = container.firstElementChild as HTMLElement;
    expect(bar.className).not.toContain("translate-y");
  });

  it("asks for a variant when nothing is chosen", () => {
    renderBar("chooseVariant", null);
    const button = screen.getByRole("button", { name: "Хувилбар сонгоно уу" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it("shows sold out as a disabled button", () => {
    renderBar("outOfStock");
    const button = screen.getByRole("button", { name: "Дууссан" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it("enables the button for a buyable variant", () => {
    renderBar("ready");
    const button = screen.getByRole("button", { name: "Сагсанд хийх" }) as HTMLButtonElement;
    expect(button.disabled).toBe(false);
  });
});

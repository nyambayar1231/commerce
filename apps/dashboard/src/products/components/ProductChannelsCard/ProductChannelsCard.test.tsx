// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LocaleProvider } from "../../../components/Locale/Locale";
import type { ProductErrorFragment } from "../../../graphql/types.generated";
import { ProductChannelsCard } from "./ProductChannelsCard";

afterEach(cleanup);

const renderCard = (
  props: Partial<Parameters<typeof ProductChannelsCard>[0]> = {},
  onChangeIsPublished = vi.fn(),
  onChangeIsWholesale = vi.fn(),
) => {
  render(
    <LocaleProvider>
      <ProductChannelsCard
        isPublished
        isWholesale
        publishedAt="2026-02-03T10:00:00Z"
        disabled={false}
        errors={[]}
        onChangeIsPublished={onChangeIsPublished}
        onChangeIsWholesale={onChangeIsWholesale}
        {...props}
      />
    </LocaleProvider>,
  );

  return { onChangeIsPublished, onChangeIsWholesale };
};

const toggle = (id: "published-toggle" | "wholesale-toggle") =>
  document.querySelector<HTMLButtonElement>(`[data-test-id="${id}"]`);

describe("ProductChannelsCard", () => {
  it("shows both sales channels and the online publication date", () => {
    renderCard();

    const expectedDate = new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
      new Date("2026-02-03T10:00:00Z"),
    );

    expect(screen.getByText("Sales channels")).toBeTruthy();
    expect(screen.getByText("Online store")).toBeTruthy();
    expect(screen.getByText("Wholesale store")).toBeTruthy();
    expect(screen.getByText(`since ${expectedDate}`)).toBeTruthy();
    expect(toggle("published-toggle")?.getAttribute("aria-pressed")).toBe("true");
    expect(toggle("wholesale-toggle")?.getAttribute("aria-pressed")).toBe("true");
  });

  it("notes that an online-hidden product is not on the website", () => {
    renderCard({ isPublished: false, publishedAt: null });

    expect(screen.getByText("Customers can't see this product on the website.")).toBeTruthy();
    expect(screen.queryByText("Not sold anywhere.")).toBeNull();
    expect(toggle("published-toggle")?.getAttribute("aria-pressed")).toBe("false");
  });

  it("shows one note when the product is not sold anywhere", () => {
    renderCard({ isPublished: false, isWholesale: false, publishedAt: null });

    expect(screen.getByText("Not sold anywhere.")).toBeTruthy();
    expect(screen.queryByText("Customers can't see this product on the website.")).toBeNull();
  });

  it("toggles the online and wholesale stores independently", () => {
    const { onChangeIsPublished, onChangeIsWholesale } = renderCard();

    fireEvent.click(toggle("published-toggle") as HTMLButtonElement);
    fireEvent.click(toggle("wholesale-toggle") as HTMLButtonElement);

    expect(onChangeIsPublished).toHaveBeenCalledWith(false);
    expect(onChangeIsWholesale).toHaveBeenCalledWith(false);
  });

  it("shows the API's publish and wholesale errors on the card", () => {
    const errors: ProductErrorFragment[] = [
      {
        __typename: "ProductError",
        code: "PRODUCT_WITHOUT_VARIANTS",
        field: "isPublished",
        message: "You must add at least one variant to be able to publish.",
      },
      {
        __typename: "ProductError",
        code: "PRODUCT_WITHOUT_CATEGORY",
        field: "isWholesale",
        message: "Wholesale store is unavailable.",
      },
    ];
    renderCard({ errors });

    expect(
      screen.getByText("You must add at least one variant to be able to publish."),
    ).toBeTruthy();
    expect(screen.getByText("Wholesale store is unavailable.")).toBeTruthy();
  });
});

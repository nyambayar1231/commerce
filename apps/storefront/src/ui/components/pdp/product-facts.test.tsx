// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string, values?: Record<string, string | number>) => {
    if (ns === "home" && key === "delivery") return "Улаанбаатар хотод хүргэлттэй";
    if (ns === "plp" && key === "priceFrom") return `${values?.price}-өөс`;
    if (ns === "pdp") {
      if (key === "deliveryFee") return `Хүргэлтийн төлбөр ${values?.price}`;
      if (key === "deliveryFree") return "Хүргэлт үнэгүй";
      if (key === "inStock") return "Бэлэн байна";
      if (key === "lowStock") return `Цөөн үлдсэн: ${values?.count}`;
      if (key === "outOfStock") return "Дууссан";
    }
    return `${ns}.${key}`;
  },
}));

const { ProductFacts } = await import("./product-facts");

// Direction A's facts box (M17.6a): the delivery row's three price shapes and the stock row's
// three states; the stock row needs a selected variant, and with neither row the box is absent.

afterEach(cleanup);

describe("ProductFacts", () => {
  it("shows the cheapest price as a starting price when several methods differ", () => {
    render(<ProductFacts delivery={{ kind: "price", price: "5,000₮", from: true }} stock={null} />);
    expect(screen.getByText("Улаанбаатар хотод хүргэлттэй")).toBeTruthy();
    expect(screen.getByText("Хүргэлтийн төлбөр 5,000₮-өөс")).toBeTruthy();
  });

  it("shows a single price as itself", () => {
    render(
      <ProductFacts delivery={{ kind: "price", price: "5,000₮", from: false }} stock={null} />,
    );
    expect(screen.getByText("Хүргэлтийн төлбөр 5,000₮")).toBeTruthy();
  });

  it("says delivery is free when the cheapest method is free", () => {
    render(<ProductFacts delivery={{ kind: "free" }} stock={null} />);
    expect(screen.getByText("Хүргэлт үнэгүй")).toBeTruthy();
  });

  it("shows the selected variant in stock", () => {
    render(<ProductFacts delivery={null} stock={{ state: "inStock", quantity: null }} />);
    expect(screen.getByText("Бэлэн байна")).toBeTruthy();
  });

  it("shows the remaining count for a low-stock variant", () => {
    render(<ProductFacts delivery={null} stock={{ state: "lowStock", quantity: 3 }} />);
    expect(screen.getByText("Цөөн үлдсэн: 3")).toBeTruthy();
  });

  it("shows a sold-out variant as sold out", () => {
    render(<ProductFacts delivery={null} stock={{ state: "outOfStock", quantity: null }} />);
    expect(screen.getByText("Дууссан")).toBeTruthy();
  });

  it("has no stock row while no variant is selected", () => {
    render(<ProductFacts delivery={{ kind: "free" }} stock={null} />);
    expect(screen.queryByText("Бэлэн байна")).toBeNull();
    expect(screen.queryByText("Дууссан")).toBeNull();
  });

  it("renders no box when there is no delivery method and no selection", () => {
    const { container } = render(<ProductFacts delivery={null} stock={null} />);
    expect(container.innerHTML).toBe("");
  });
});

// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string, values?: Record<string, string>) => {
    if (key === "delivery") return "Улаанбаатар хотод хүргэлттэй";
    if (ns === "plp" && key === "priceFrom") return `${values?.price}-өөс`;
    if (key === "deliveryFree") return "Үнэгүй";
    return `${ns}.${key}`;
  },
}));

const { DeliveryLine } = await import("./delivery-line");

// The hero's delivery line: the label and the price in one of three shapes: a starting
// price ("5,000₮-өөс", the cards' label), one price, or free.

afterEach(() => {
  cleanup();
});

describe("DeliveryLine", () => {
  it("reads the label and the starting price", () => {
    render(<DeliveryLine delivery={{ kind: "price", price: "5,000₮", from: true }} />);

    expect(screen.getByText("Улаанбаатар хотод хүргэлттэй")).toBeTruthy();
    expect(screen.getByText("5,000₮-өөс")).toBeTruthy();
  });

  it("shows a single price as itself", () => {
    render(<DeliveryLine delivery={{ kind: "price", price: "5,000₮", from: false }} />);

    expect(screen.getByText("5,000₮")).toBeTruthy();
  });

  it("shows free delivery", () => {
    render(<DeliveryLine delivery={{ kind: "free" }} />);

    expect(screen.getByText("Үнэгүй")).toBeTruthy();
  });

  it("hides the truck icon from assistive tech", () => {
    render(<DeliveryLine delivery={{ kind: "free" }} />);

    expect(document.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });
});

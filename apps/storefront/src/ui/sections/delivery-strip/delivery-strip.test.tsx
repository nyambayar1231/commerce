// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string, values?: Record<string, string>) => {
    if (key === "delivery") return "Улаанбаатар хотод хүргэлттэй";
    if (ns === "plp" && key === "priceFrom") return `Эхлэх үнэ: ${values?.price}`;
    if (key === "deliveryFree") return "Үнэгүй";
    return `${ns}.${key}`;
  },
}));

const { DeliveryStrip, DeliveryStripSkeleton } = await import("./delivery-strip");

// The home's delivery strip (M17.4c): the label and the price in one of three shapes: a starting
// price ("Эхлэх үнэ: …", the cards' label), one price, or free.

afterEach(() => {
  cleanup();
});

describe("DeliveryStrip", () => {
  it("reads the label and the starting price", () => {
    render(<DeliveryStrip delivery={{ kind: "price", price: "₮ 5,000", from: true }} />);

    expect(screen.getByText("Улаанбаатар хотод хүргэлттэй")).toBeTruthy();
    expect(screen.getByText("Эхлэх үнэ: ₮ 5,000")).toBeTruthy();
  });

  it("shows a single price as itself", () => {
    render(<DeliveryStrip delivery={{ kind: "price", price: "₮ 5,000", from: false }} />);

    expect(screen.getByText("₮ 5,000")).toBeTruthy();
  });

  it("shows free delivery", () => {
    render(<DeliveryStrip delivery={{ kind: "free" }} />);

    expect(screen.getByText("Үнэгүй")).toBeTruthy();
  });

  it("hides the truck icon from assistive tech", () => {
    render(<DeliveryStrip delivery={{ kind: "free" }} />);

    expect(document.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("DeliveryStripSkeleton", () => {
  it("is hidden from assistive tech and keeps the strip's box", () => {
    render(<DeliveryStripSkeleton />);

    const box = document.querySelector("[aria-hidden='true']");
    expect(box).not.toBeNull();
    expect(box?.querySelector(".animate-pulse.rounded-card")).not.toBeNull();
  });
});

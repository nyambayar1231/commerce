// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let pathname = "/";

vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ href, children, ...rest }: { href: string; children: ReactNode }) =>
      createElement("a", { href, ...rest }, children),
  };
});
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));
vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string, values?: Record<string, unknown>) =>
    key === "cartButton" ? `Сагс, ${values?.count} бараа` : `${ns}.${key}`,
}));

const { BottomBar, BottomBarLink } = await import("./bottom-bar");

// The phone bottom bar: four tabs, the current one marked from the pathname, the cart's count in
// its badge and accessible name, and the account tab following the session.

beforeEach(() => {
  pathname = "/";
});

afterEach(() => {
  cleanup();
});

function link(): HTMLElement {
  return screen.getByRole("link");
}

describe("BottomBar", () => {
  it("marks Нүүр as current only on the home page", () => {
    pathname = "/";
    render(<BottomBarLink tab="home" />);
    expect(link().getAttribute("href")).toBe("/");
    expect(link().getAttribute("aria-current")).toBe("page");
    cleanup();

    pathname = "/products";
    render(<BottomBarLink tab="home" />);
    expect(link().getAttribute("aria-current")).toBeNull();
  });

  it("marks Сагс as current only on the cart page", () => {
    pathname = "/cart";
    render(<BottomBarLink tab="cart" count={0} />);
    expect(link().getAttribute("aria-current")).toBe("page");
    cleanup();

    pathname = "/cart/anything";
    render(<BottomBarLink tab="cart" count={0} />);
    expect(link().getAttribute("aria-current")).toBeNull();
  });

  it("marks Миний as current on the account pages and sign-in", () => {
    for (const path of ["/account", "/account/orders", "/login"]) {
      pathname = path;
      render(<BottomBarLink tab="account" />);
      expect(link().getAttribute("aria-current")).toBe("page");
      cleanup();
    }

    pathname = "/products";
    render(<BottomBarLink tab="account" />);
    expect(link().getAttribute("aria-current")).toBeNull();
  });

  it("links Ангилал to the category screen and marks it current there", () => {
    for (const path of ["/categories", "/categories/induu"]) {
      pathname = path;
      render(<BottomBarLink tab="categories" />);
      expect(link().getAttribute("href")).toBe("/categories");
      expect(link().getAttribute("aria-current")).toBe("page");
      cleanup();
    }

    pathname = "/";
    render(<BottomBarLink tab="categories" />);
    expect(link().getAttribute("href")).toBe("/categories");
    expect(link().getAttribute("aria-current")).toBeNull();
  });

  it("shows the cart count in a badge and in the accessible name", () => {
    render(<BottomBarLink tab="cart" count={3} />);
    expect(screen.getByRole("link", { name: "Сагс, 3 бараа" })).toBeTruthy();
    expect(screen.getByText("3")).toBeTruthy();
    cleanup();

    render(<BottomBarLink tab="cart" count={12} />);
    expect(screen.getByRole("link", { name: "Сагс, 12 бараа" })).toBeTruthy();
    expect(screen.getByText("9+")).toBeTruthy();
  });

  it("hides the cart badge at zero but keeps the count in the accessible name", () => {
    render(<BottomBarLink tab="cart" count={0} />);
    expect(screen.getByRole("link", { name: "Сагс, 0 бараа" })).toBeTruthy();
    expect(screen.queryByText("0")).toBeNull();
  });

  it("points Миний at the account when signed in and at sign-in otherwise", () => {
    render(<BottomBarLink tab="account" signedIn />);
    expect(link().getAttribute("href")).toBe("/account");
    cleanup();

    render(<BottomBarLink tab="account" />);
    expect(link().getAttribute("href")).toBe("/login");
  });

  it("renders the frame's four slots in a labelled nav", () => {
    render(
      <BottomBar
        home={<span>home slot</span>}
        categories={<span>categories slot</span>}
        cart={<span>cart slot</span>}
        account={<span>account slot</span>}
      />,
    );
    expect(screen.getByRole("navigation", { name: "nav.main" })).toBeTruthy();
    expect(screen.getByText("home slot")).toBeTruthy();
    expect(screen.getByText("categories slot")).toBeTruthy();
    expect(screen.getByText("cart slot")).toBeTruthy();
    expect(screen.getByText("account slot")).toBeTruthy();
  });

  it("can be hidden from the first byte by a page that sets data-hide-bottom-bar", () => {
    render(
      <BottomBar
        home={<span>home slot</span>}
        categories={<span>categories slot</span>}
        cart={<span>cart slot</span>}
        account={<span>account slot</span>}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "nav.main" });
    expect(nav.className).toContain("[body:has([data-hide-bottom-bar])_&]:hidden");
  });
});

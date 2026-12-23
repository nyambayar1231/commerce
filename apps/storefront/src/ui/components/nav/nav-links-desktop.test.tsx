// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CategoryNavNode } from "@/lib/catalog/types";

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
  useTranslations: (ns: string) => (key: string, values?: Record<string, string>) => {
    if (key === "allProducts") return "Бүх бүтээгдэхүүн";
    if (key === "viewAll") return "Бүгдийг үзэх";
    if (key === "viewAllScope") return `${values?.label}:`;
    return `${ns}.${key}`;
  },
}));

const { NavLinksDesktop } = await import("./nav-links-desktop");

// The desktop nav follows the published category tree: "Бүх бүтээгдэхүүн" first, then the
// top-level categories as links or disclosure buttons. One full-width panel at a time, opened by
// click or by a mouse resting on the trigger, closed by Escape (focus back on the trigger), a
// press outside, following a link, or a navigation; the top-level item holding the current page
// is marked.

function leaf(slug: string, name: string, productCount: number): CategoryNavNode {
  return { name, slug, href: `/categories/${slug}`, productCount, children: [] };
}

function manyChildren(): CategoryNavNode[] {
  return Array.from({ length: 11 }, (_, index) =>
    leaf(`baraa-${index + 1}`, `Бараа ${index + 1}`, index + 1),
  );
}

const categories: CategoryNavNode[] = [
  {
    name: "Гэр ахуйн цахилгаан хэрэгсэл",
    slug: "ger-ahuy",
    href: "/categories/ger-ahuy",
    productCount: 42,
    children: [
      {
        name: "Гал тогооны хэрэгсэл",
        slug: "gal-togoo",
        href: "/categories/gal-togoo",
        productCount: 30,
        children: manyChildren(),
      },
      leaf("tseverlegee", "Цэвэрлэгээ", 12),
    ],
  },
  {
    name: "Гоо сайхан",
    slug: "goo-saihan",
    href: "/categories/goo-saihan",
    productCount: 18,
    children: [leaf("nuur-budag", "Нүүр будаг", 18)],
  },
  leaf("beleg", "Бэлэг дурсгал", 5),
];

beforeEach(() => {
  pathname = "/";
});

afterEach(() => {
  cleanup();
});

function panel(slug = "ger-ahuy"): HTMLElement {
  const element = document.getElementById(`nav-panel-${slug}`);
  if (element === null) throw new Error(`no panel ${slug}`);
  return element;
}

function trigger(name = "Гэр ахуйн цахилгаан хэрэгсэл"): HTMLButtonElement {
  return screen.getByRole("button", { name });
}

function topItem(name = "Гэр ахуйн цахилгаан хэрэгсэл"): HTMLLIElement {
  const item = screen.getByText(name).closest("li");
  if (item === null) throw new Error(`no item ${name}`);
  return item;
}

/** The first link inside `scope` (the nav row, or one panel). */
function firstLink(scope: HTMLElement): HTMLElement {
  const [first] = within(scope).getAllByRole("link");
  if (first === undefined) throw new Error("no link");
  return first;
}

/** A mouse entering or leaving one top-level item (React synthesizes enter/leave from over/out). */
function pointerOver(element: HTMLElement) {
  fireEvent.pointerOver(element, { pointerType: "mouse" });
}
function pointerOut(element: HTMLElement) {
  fireEvent.pointerOut(element, { pointerType: "mouse", relatedTarget: document.body });
}
function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe("NavLinksDesktop", () => {
  it("renders Бүх бүтээгдэхүүн first, a button per parent and a link per childless category", () => {
    render(<NavLinksDesktop categories={categories} />);

    const first = firstLink(document.body);
    expect(first.textContent).toBe("Бүх бүтээгдэхүүн");
    expect(first.getAttribute("href")).toBe("/products");

    expect(trigger("Гэр ахуйн цахилгаан хэрэгсэл").getAttribute("aria-expanded")).toBe("false");
    expect(trigger("Гоо сайхан").getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByRole("link", { name: "Бэлэг дурсгал" }).getAttribute("href")).toBe(
      "/categories/beleg",
    );
  });

  it("opens on click: the view-all link first, then headings and leaves with their counts", () => {
    render(<NavLinksDesktop categories={categories} />);
    const button = trigger();
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.getAttribute("aria-controls")).toBe("nav-panel-ger-ahuy");

    const viewAll = firstLink(panel());
    expect(viewAll.getAttribute("href")).toBe("/categories/ger-ahuy");
    // The name holds the visible text and count (WCAG 2.5.3): a hidden prefix, no aria-label.
    expect(viewAll.getAttribute("aria-label")).toBeNull();
    expect(
      within(panel()).getByRole("link", {
        name: /^Гэр ахуйн цахилгаан хэрэгсэл: Бүгдийг үзэх \d+$/,
      }),
    ).toBe(viewAll);
    expect(viewAll.textContent).toContain("Бүгдийг үзэх");

    expect(
      within(panel()).getByRole("link", { name: "Гал тогооны хэрэгсэл 30" }).getAttribute("href"),
    ).toBe("/categories/gal-togoo");
    expect(within(panel()).getByRole("link", { name: "Бараа 1 1" }).getAttribute("href")).toBe(
      "/categories/baraa-1",
    );
    expect(within(panel()).getByRole("link", { name: "Цэвэрлэгээ 12" }).getAttribute("href")).toBe(
      "/categories/tseverlegee",
    );

    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.getElementById("nav-panel-ger-ahuy")).toBeNull();
  });

  it("closes on Escape and focuses the trigger", () => {
    render(<NavLinksDesktop categories={categories} />);
    const button = trigger();
    fireEvent.click(button);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });

  it("closes on a mousedown outside the open item", () => {
    render(<NavLinksDesktop categories={categories} />);
    const button = trigger();
    fireEvent.click(button);
    fireEvent.mouseDown(document.body);
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes when focus moves outside, not when it drops to nothing", () => {
    render(<NavLinksDesktop categories={categories} />);
    const button = trigger();
    fireEvent.click(button);
    // A click on unfocusable panel space blurs with no related target: the panel stays.
    fireEvent.blur(button, { relatedTarget: null });
    expect(button.getAttribute("aria-expanded")).toBe("true");
    // Tab to an element outside the item closes it.
    fireEvent.blur(button, { relatedTarget: screen.getByRole("link", { name: "Бэлэг дурсгал" }) });
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes when a link in the panel is followed", () => {
    render(<NavLinksDesktop categories={categories} />);
    const button = trigger();
    fireEvent.click(button);
    fireEvent.click(within(panel()).getByRole("link", { name: "Цэвэрлэгээ 12" }));
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });

  it("opens one panel at a time", () => {
    render(<NavLinksDesktop categories={categories} />);
    const first = trigger();
    fireEvent.click(first);
    const second = trigger("Гоо сайхан");
    fireEvent.click(second);
    expect(first.getAttribute("aria-expanded")).toBe("false");
    expect(second.getAttribute("aria-expanded")).toBe("true");
    expect(document.getElementById("nav-panel-ger-ahuy")).toBeNull();
    expect(document.getElementById("nav-panel-goo-saihan")).not.toBeNull();
  });

  it("shows nine links and Бүгдийг үзэх when a cell has eleven children", () => {
    render(<NavLinksDesktop categories={categories} />);
    fireEvent.click(trigger());

    const heading = within(panel()).getByRole("link", { name: "Гал тогооны хэрэгсэл 30" });
    const cell = heading.closest("div");
    expect(cell).not.toBeNull();
    if (cell === null) return;

    const links = within(cell).getAllByRole("link");
    // The heading, nine children, then the view-all link.
    expect(links).toHaveLength(11);
    expect(within(cell).getByRole("link", { name: "Бараа 9 9" })).toBeTruthy();
    expect(within(cell).queryByRole("link", { name: "Бараа 10 10" })).toBeNull();
    const viewAll = within(cell).getByRole("link", {
      name: "Гал тогооны хэрэгсэл: Бүгдийг үзэх",
    });
    expect(viewAll.getAttribute("href")).toBe("/categories/gal-togoo");
  });

  describe("hover", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    it("does not open before 300 ms and opens at 300 ms", () => {
      render(<NavLinksDesktop categories={categories} />);
      const item = topItem();
      pointerOver(item);
      advance(299);
      expect(document.getElementById("nav-panel-ger-ahuy")).toBeNull();
      advance(1);
      expect(document.getElementById("nav-panel-ger-ahuy")).not.toBeNull();
    });

    it("closes 300 ms after the pointer leaves", () => {
      render(<NavLinksDesktop categories={categories} />);
      const item = topItem();
      pointerOver(item);
      advance(300);
      expect(document.getElementById("nav-panel-ger-ahuy")).not.toBeNull();

      pointerOut(item);
      advance(299);
      expect(document.getElementById("nav-panel-ger-ahuy")).not.toBeNull();
      advance(1);
      expect(document.getElementById("nav-panel-ger-ahuy")).toBeNull();
    });

    it("keeps the panel open when the pointer re-enters within 300 ms", () => {
      render(<NavLinksDesktop categories={categories} />);
      const item = topItem();
      pointerOver(item);
      advance(300);
      pointerOut(item);
      advance(150);
      pointerOver(item);
      advance(400);
      expect(document.getElementById("nav-panel-ger-ahuy")).not.toBeNull();
    });

    it("never opens on a touch pointer", () => {
      render(<NavLinksDesktop categories={categories} />);
      fireEvent.pointerOver(topItem(), { pointerType: "touch" });
      advance(1000);
      expect(document.getElementById("nav-panel-ger-ahuy")).toBeNull();
    });

    it("pins a hover-opened panel when its trigger is clicked", () => {
      render(<NavLinksDesktop categories={categories} />);
      const item = topItem();
      const button = trigger();
      pointerOver(item);
      advance(300);
      expect(button.getAttribute("aria-expanded")).toBe("true");

      fireEvent.click(button);
      expect(button.getAttribute("aria-expanded")).toBe("true");
      pointerOut(item);
      advance(400);
      expect(button.getAttribute("aria-expanded")).toBe("true");
    });
  });

  describe("current scope", () => {
    it("marks the top-level item of a nested category and its link in the panel", () => {
      pathname = "/categories/baraa-1";
      render(<NavLinksDesktop categories={categories} />);

      expect(topItem().getAttribute("data-current")).toBe("true");
      expect(
        screen
          .getByRole("link", { name: "Бэлэг дурсгал" })
          .closest("li")
          ?.getAttribute("data-current"),
      ).toBeNull();

      fireEvent.click(trigger());
      const leafLink = within(panel()).getByRole("link", { name: "Бараа 1 1" });
      expect(leafLink.getAttribute("aria-current")).toBe("page");
    });

    it("marks Бүх бүтээгдэхүүн as current on the products page", () => {
      pathname = "/products";
      render(<NavLinksDesktop categories={categories} />);
      const link = firstLink(document.body);
      expect(link.getAttribute("aria-current")).toBe("page");
      expect(link.className).toContain("border-primary");
    });
  });
});

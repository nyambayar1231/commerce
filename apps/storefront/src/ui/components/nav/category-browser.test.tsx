// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CategoryNavNode } from "@/lib/catalog/types";

vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ href, children, ...rest }: { href: string; children: ReactNode }) =>
      createElement("a", { href, ...rest }, children),
  };
});
vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string, values?: Record<string, string>) => {
    if (key === "allProducts") return "Бүх бүтээгдэхүүн";
    if (key === "viewAll") return "Бүгдийг үзэх";
    if (key === "viewAllScope") return `${values?.label}:`;
    return `${ns}.${key}`;
  },
}));

const { CategoryBrowser, CategoryBrowserSkeleton } = await import("./category-browser");

// The category screen: the rail lists the tree's groups in order, the selected group's panel
// shows "Бүгдийг үзэх" first and then its subcategories with counts, the rail works with the
// arrow keys, and the selection lives in the URL hash (Back from a category keeps the group).

function leaf(slug: string, name: string, productCount: number): CategoryNavNode {
  return { name, slug, href: `/categories/${slug}`, productCount, children: [] };
}

const groups: CategoryNavNode[] = [
  {
    name: "Гал тогоо",
    slug: "gal-togoo",
    href: "/categories/gal-togoo",
    productCount: 12,
    children: [leaf("ayaga", "Аяга", 7), leaf("halbaga", "Халбага", 5)],
  },
  leaf("ger-ahuy", "Гэр ахуй", 3),
];

beforeEach(() => {
  window.history.replaceState(null, "", "/categories");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function tab(name: string): HTMLElement {
  return screen.getByRole("tab", { name });
}

describe("CategoryBrowser", () => {
  it("lists the groups in the rail, in tree order", () => {
    render(<CategoryBrowser groups={groups} />);
    expect(screen.getAllByRole("tab").map((item) => item.textContent)).toEqual([
      "Гал тогоо",
      "Гэр ахуй",
    ]);
  });

  it("starts on the first group: its heading, the view-all row and a row per child with counts", () => {
    render(<CategoryBrowser groups={groups} />);

    expect(tab("Гал тогоо").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("heading", { level: 2, name: "Гал тогоо" })).toBeTruthy();

    const panel = screen.getByRole("tabpanel");
    const viewAll = within(panel).getByRole("link", { name: "Гал тогоо: Бүгдийг үзэх 12" });
    expect(viewAll.getAttribute("href")).toBe("/categories/gal-togoo");
    expect(viewAll.textContent).toContain("Бүгдийг үзэх");
    expect(viewAll.textContent).toContain("12");

    expect(within(panel).getByRole("link", { name: "Аяга 7" }).getAttribute("href")).toBe(
      "/categories/ayaga",
    );
    expect(within(panel).getByRole("link", { name: "Халбага 5" }).getAttribute("href")).toBe(
      "/categories/halbaga",
    );
  });

  it("hides the focus ring after a tap and brings it back for the keyboard", () => {
    const { container } = render(<CategoryBrowser groups={groups} />);
    const root = container.firstElementChild as HTMLElement;
    fireEvent.pointerDown(tab("Гэр ахуй"));
    expect(root.dataset.pointer).toBe("");
    fireEvent.keyDown(tab("Гэр ахуй"), { key: "ArrowUp" });
    expect(root.dataset.pointer).toBeUndefined();
  });

  it("opens a group at its heading when the page was scrolled down", () => {
    const { container } = render(<CategoryBrowser groups={groups} />);
    const root = container.firstElementChild as HTMLElement;
    root.scrollIntoView = vi.fn();
    root.getBoundingClientRect = () => ({ top: -300 }) as DOMRect;
    fireEvent.mouseDown(tab("Гэр ахуй"), { button: 0 });
    expect(root.scrollIntoView).toHaveBeenCalledWith({ block: "start" });
  });

  it("shows another group's panel on click and writes its slug to the hash", () => {
    const replace = vi.spyOn(window.history, "replaceState");
    render(<CategoryBrowser groups={groups} />);

    // Radix's tab activates on mousedown (a real click focuses the tab and selects it).
    fireEvent.mouseDown(tab("Гэр ахуй"));

    expect(tab("Гэр ахуй").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("heading", { level: 2, name: "Гэр ахуй" })).toBeTruthy();
    expect(replace).toHaveBeenCalledWith(null, "", "#ger-ahuy");
  });

  it("selects the group named by the hash on mount", () => {
    window.location.hash = "#ger-ahuy";
    render(<CategoryBrowser groups={groups} />);
    expect(tab("Гэр ахуй").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("heading", { level: 2, name: "Гэр ахуй" })).toBeTruthy();
  });

  it("keeps the first group when the hash names no group", () => {
    window.location.hash = "#nope";
    render(<CategoryBrowser groups={groups} />);
    expect(tab("Гал тогоо").getAttribute("aria-selected")).toBe("true");
  });

  it("moves to the next group with ArrowDown on the rail", async () => {
    render(<CategoryBrowser groups={groups} />);

    // Radix moves the roving focus in a task after the key event; focusing a tab activates it.
    await act(async () => {
      fireEvent.keyDown(tab("Гал тогоо"), { key: "ArrowDown" });
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(tab("Гэр ахуй").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("heading", { level: 2, name: "Гэр ахуй" })).toBeTruthy();
  });

  it("shows only the view-all row for a group without children", () => {
    window.location.hash = "#ger-ahuy";
    render(<CategoryBrowser groups={groups} />);

    const links = within(screen.getByRole("tabpanel")).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]?.textContent).toContain("Бүгдийг үзэх");
  });

  it("shows the empty message and the link to all products when there are no groups", () => {
    render(<CategoryBrowser groups={[]} />);

    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.getByText("categories.empty")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Бүх бүтээгдэхүүн" }).getAttribute("href")).toBe(
      "/products",
    );
  });
});

describe("CategoryBrowserSkeleton", () => {
  it("is hidden from assistive tech and pulses in the real layout", () => {
    render(<CategoryBrowserSkeleton />);
    expect(document.querySelector("[aria-hidden='true']")).not.toBeNull();
    expect(document.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
  });
});

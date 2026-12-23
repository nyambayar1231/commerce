// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CategoryLinkView, CategoryNavNode } from "@/lib/catalog/types";

vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ href, children, ...rest }: { href: string; children: ReactNode }) =>
      createElement("a", { href, ...rest }, children),
  };
});
vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string, values?: Record<string, string>) => {
    if (key === "home") return "Нүүр";
    if (key === "ariaLabel") return "Таны байршил";
    if (key === "title" && ns === "categories") return "Ангилал";
    if (key === "childCategories") return "Дэд ангилалууд";
    if (key === "productCount") return `${values?.count} бүтээгдэхүүн`;
    return `${ns}.${key}`;
  },
}));

const { CategoryPageHeader } = await import("./category-page-header");

// The category page's header: a phone back link to the parent (or the category screen at the top
// level), the desktop trail with home first, the title, and one text tile per subcategory.

const ancestors: CategoryLinkView[] = [
  { name: "Гэр ахуй", href: "/categories/ger-akhui" },
  { name: "Гал тогоо", href: "/categories/gal-togoo" },
];

function navNode(name: string, slug: string, productCount: number): CategoryNavNode {
  return { name, slug, href: `/categories/${slug}`, productCount, children: [] };
}

afterEach(() => {
  cleanup();
});

describe("CategoryPageHeader", () => {
  it("links the phone back link to the last ancestor", () => {
    render(<CategoryPageHeader name="Аяга" ancestors={ancestors} subcategories={[]} />);
    const [back] = screen.getAllByRole("link");
    expect(back?.getAttribute("href")).toBe("/categories/gal-togoo");
    expect(back?.textContent).toBe("Гал тогоо");
  });

  it("links to the category screen for a top-level category", () => {
    render(<CategoryPageHeader name="Гэр ахуй" ancestors={[]} subcategories={[]} />);
    const [back] = screen.getAllByRole("link");
    expect(back?.getAttribute("href")).toBe("/categories");
    expect(back?.textContent).toBe("Ангилал");
  });

  it("starts the trail with home and ends it with the current name as plain text", () => {
    render(<CategoryPageHeader name="Аяга" ancestors={ancestors} subcategories={[]} />);
    const trail = screen.getByRole("navigation", { name: "Таны байршил" });
    const items = within(trail).getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(
      within(items[0] as HTMLElement)
        .getByRole("link")
        .getAttribute("href"),
    ).toBe("/");
    expect(items[0]?.textContent).toBe("Нүүр");
    expect(items[3]?.textContent).toBe("Аяга");
    expect(within(items[3] as HTMLElement).queryByRole("link")).toBeNull();
  });

  it("renders one tile per subcategory with its href and count", () => {
    render(
      <CategoryPageHeader
        name="Гэр ахуй"
        ancestors={[]}
        subcategories={[
          navNode("Гал тогоо", "gal-togoo", 8),
          navNode("Цэвэрлэгээ", "tseverlegee", 3),
        ]}
      />,
    );
    const tiles = screen.getByRole("navigation", { name: "Дэд ангилалууд" });
    expect(within(tiles).getAllByRole("listitem")).toHaveLength(2);
    const first = within(tiles).getByRole("link", { name: /Гал тогоо/ });
    expect(first.getAttribute("href")).toBe("/categories/gal-togoo");
    expect(first.textContent).toContain("8 бүтээгдэхүүн");
    expect(within(tiles).getByText("3 бүтээгдэхүүн")).toBeTruthy();
  });

  it("renders no subcategory nav when there are none", () => {
    render(<CategoryPageHeader name="Аяга" ancestors={ancestors} subcategories={[]} />);
    expect(screen.queryByRole("navigation", { name: "Дэд ангилалууд" })).toBeNull();
  });

  it("renders no phone back link when back is null", () => {
    render(
      <CategoryPageHeader name="Бүх бүтээгдэхүүн" ancestors={[]} subcategories={[]} back={null} />,
    );
    expect(screen.queryByRole("link", { name: "Ангилал" })).toBeNull();
    const trail = screen.getByRole("navigation", { name: "Таны байршил" });
    expect(within(trail).getAllByRole("link")).toHaveLength(1);
  });

  it("renders no phone back link to a parent when back is null", () => {
    render(<CategoryPageHeader name="Аяга" ancestors={ancestors} subcategories={[]} back={null} />);
    // Only the desktop trail links the parent now; the phone row's link is gone.
    const parentLinks = screen.getAllByRole("link", { name: "Гал тогоо" });
    expect(parentLinks).toHaveLength(1);
    expect(parentLinks[0]?.className).not.toContain("md:hidden");
  });

  it("renders the given back link on phones", () => {
    render(
      <CategoryPageHeader
        name="Аяга"
        ancestors={ancestors}
        subcategories={[]}
        back={{ name: "Бүх бүтээгдэхүүн", href: "/products" }}
      />,
    );
    const back = screen.getByRole("link", { name: "Бүх бүтээгдэхүүн" });
    expect(back.getAttribute("href")).toBe("/products");
  });
});

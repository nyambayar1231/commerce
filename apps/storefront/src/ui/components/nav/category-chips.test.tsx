// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CategoryNavNode } from "@/lib/catalog/types";

vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ href, children, ...rest }: { href: string; children: ReactNode }) =>
      createElement("a", { href, ...rest }, children),
  };
});
vi.mock("next-intl", () => ({
  useTranslations: (ns: string) => (key: string) =>
    key === "chipsLabel" ? "Түгээмэл ангилал" : `${ns}.${key}`,
}));

const { CategoryChips, CategoryChipsSkeleton } = await import("./category-chips");

// The home's category chips (M17.4c): a labelled nav with one link per category, in the order the
// loader decided, and nothing at all for an empty shop.

function node(name: string, slug: string): CategoryNavNode {
  return { name, slug, href: `/categories/${slug}`, productCount: 1, children: [] };
}

const categories = [
  node("Хоол хийх хэрэгсэл", "kool-hiih"),
  node("Хутга & Ганбанз", "hutga-ganbanz"),
  node("Индүү", "indyy"),
];

afterEach(() => {
  cleanup();
});

describe("CategoryChips", () => {
  it("labels the nav for assistive tech", () => {
    render(<CategoryChips categories={categories} />);

    expect(screen.getByRole("navigation", { name: "Түгээмэл ангилал" })).toBeTruthy();
  });

  it("links each category in order, with its href", () => {
    render(<CategoryChips categories={categories} />);

    const nav = screen.getByRole("navigation", { name: "Түгээмэл ангилал" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      "Хоол хийх хэрэгсэл",
      "Хутга & Ганбанз",
      "Индүү",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/categories/kool-hiih",
      "/categories/hutga-ganbanz",
      "/categories/indyy",
    ]);
  });

  it("renders nothing for an empty list", () => {
    const { container } = render(<CategoryChips categories={[]} />);

    expect(container.innerHTML).toBe("");
  });
});

describe("CategoryChipsSkeleton", () => {
  it("is hidden from assistive tech and reserves five chip-sized bars", () => {
    render(<CategoryChipsSkeleton />);

    expect(document.querySelector("[aria-hidden='true']")).not.toBeNull();
    expect(document.querySelectorAll("li.h-11.w-28")).toHaveLength(5);
  });
});

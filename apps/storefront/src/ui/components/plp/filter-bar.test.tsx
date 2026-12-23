// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { FilterBarView } from "@/lib/catalog/types";

vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ href, children, ...rest }: { href: string; children: ReactNode }) =>
      createElement("a", { href, ...rest }, children),
    useLinkStatus: () => ({ pending: false }),
  };
});
vi.mock("next-intl", () => {
  const words: Record<string, string> = {
    filters: "Шүүлтүүр",
    closeFilters: "Шүүлтүүрийг хаах",
    clearFilters: "Шүүлтүүрийг арилгах",
    sortLabel: "Эрэмблэх",
    "sortOptions.newest": "Шинэ нь эхэнд",
    filterCategory: "Ангилал",
    filterCollection: "Коллекц",
    filterPrice: "Үнэ",
    allCategories: "Бүх ангилал",
    allCollections: "Бүх коллекц",
    allPrices: "Бүх үнэ",
  };
  return {
    useTranslations: (ns: string) => (key: string, values?: Record<string, string>) => {
      if (ns === "plp" && key === "productCount") return `${values?.count} бүтээгдэхүүн`;
      if (ns === "plp" && words[key] !== undefined) return words[key];
      return ns === "plp" ? key : `${ns}.${key}`;
    },
  };
});

const { FilterBar } = await import("./filter-bar");

// The filter bar on the design system (system.md §3, §4, §7): 44 px outline triggers and pills,
// no uppercase in the phone sheet, and the selected count inside the trigger's accessible name.

function view(categoryCount = 0): FilterBarView {
  return {
    groups: [
      {
        id: "category",
        count: categoryCount,
        choices: [
          { key: "all", kind: "all", href: "/products", selected: categoryCount === 0 },
          ...(categoryCount > 0
            ? [
                {
                  key: "ger-akhui",
                  kind: "named" as const,
                  label: "Гэр ахуй",
                  href: "/products?category=ger-akhui",
                  selected: true,
                },
              ]
            : []),
        ],
      },
      {
        id: "collection",
        count: 0,
        choices: [{ key: "all", kind: "all", href: "/products", selected: true }],
      },
      {
        id: "price",
        count: 0,
        choices: [{ key: "all", kind: "all", href: "/products", selected: true }],
      },
    ],
    sortChoices: [{ sort: "newest", href: "/products", selected: true }],
    key: "products|newest",
  };
}

function renderBar(categoryCount = 0) {
  return render(
    <FilterBar
      view={view(categoryCount)}
      filtered={categoryCount > 0}
      clearHref="/products"
      totalCount={12}
    />,
  );
}

afterEach(() => {
  cleanup();
});

describe("FilterBar", () => {
  it("shows the phone sheet's group headings in sentence case (no uppercase)", () => {
    renderBar();
    // The sheet is a closed native popover, so jsdom hides it from role queries: read the DOM.
    const sheet = document.querySelector("#plp-filter-sheet") as HTMLElement;
    const headings = Array.from(sheet.querySelectorAll("h3"));
    expect(headings.map((heading) => heading.textContent)).toEqual(["Ангилал", "Коллекц", "Үнэ"]);
    for (const heading of headings) {
      expect(heading.className).toContain("text-foreground");
      expect(heading.className).not.toContain("uppercase");
    }
    expect(sheet.innerHTML).not.toContain("uppercase");
  });

  it("sizes the 'Шүүлтүүр' button and every pill as 44 px (default, not sm)", () => {
    renderBar();
    expect(screen.getByRole("button", { name: "Шүүлтүүр" }).getAttribute("data-size")).toBe(
      "default",
    );
    for (const name of ["Ангилал", "Коллекц", "Үнэ", "Эрэмблэх"]) {
      expect(screen.getByRole("button", { name }).getAttribute("data-size")).toBe("default");
    }
  });

  it("puts the selected count in the 'Шүүлтүүр' button's accessible name", () => {
    renderBar(2);
    const button = screen.getByRole("button", { name: /Шүүлтүүр\s*2/ });
    expect(button.getAttribute("data-size")).toBe("default");
  });
});

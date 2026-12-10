import { describe, expect, it } from "vitest";
import { categoryRailGroups, flattenCategoryTree, popularCategories } from "./category-nav";
import type { CategoryNavNode } from "./types";

// The phone category screen's rail (ARCHITECTURE §10.7): a pure helper over the loaded tree, no
// data access.

function nav(
  name: string,
  slug: string,
  productCount: number,
  children: CategoryNavNode[] = [],
): CategoryNavNode {
  return { name, slug, href: `/categories/${slug}`, productCount, children };
}

// The live shop's top level and its children, as the rail (M17.3c) shows them.
const liveTree = [
  nav("Гэрийн & Тавилга", "geriin-tavilga", 20, [
    nav("Гал тогоо & Хооллох хэрэгсэл", "gal-togoo", 12),
    nav("Угаалгын өрөө", "ugaalgyn-uruu", 8),
  ]),
  nav("Цахилгаан хэрэгсэл", "tsakhilgaan", 15, [
    nav("Гал тогооны цахилгаан хэрэгсэл", "gal-togoo-tsakhilgaan", 9),
    nav("Гэр ахуйн цахилгаан хэрэгсэл", "ger-akhuin-tsakhilgaan", 6),
  ]),
  nav("Аялал", "ayalal", 5),
];

describe("categoryRailGroups", () => {
  it("uses each top-level category's children as groups, keeping tree order", () => {
    expect(categoryRailGroups(liveTree).map((node) => node.name)).toEqual([
      "Гал тогоо & Хооллох хэрэгсэл",
      "Угаалгын өрөө",
      "Гал тогооны цахилгаан хэрэгсэл",
      "Гэр ахуйн цахилгаан хэрэгсэл",
      "Аялал",
    ]);
  });

  it("is empty for an empty tree", () => {
    expect(categoryRailGroups([])).toEqual([]);
  });
});

describe("flattenCategoryTree", () => {
  it("walks the tree depth-first, each node with its indentation level", () => {
    const deepTree = [
      nav("Гэр ахуй", "ger-akhui", 12, [
        nav("Гал тогоо", "gal-togoo", 9, [nav("Хутга", "hutga", 3)]),
        nav("Угаалгын өрөө", "ugaalgyn-uruu", 5),
      ]),
      nav("Гутал", "gutal", 4),
    ];
    expect(flattenCategoryTree(deepTree)).toEqual([
      { name: "Гэр ахуй", slug: "ger-akhui", level: 0 },
      { name: "Гал тогоо", slug: "gal-togoo", level: 1 },
      { name: "Хутга", slug: "hutga", level: 2 },
      { name: "Угаалгын өрөө", slug: "ugaalgyn-uruu", level: 1 },
      { name: "Гутал", slug: "gutal", level: 0 },
    ]);
  });

  it("is empty for an empty tree", () => {
    expect(flattenCategoryTree([])).toEqual([]);
  });
});

describe("popularCategories", () => {
  // Leaves at every depth: two levels deep under a top-level parent, one level deep, and a
  // top-level category without children.
  const tree = [
    nav("Гал тогоо", "gal-togoo", 140, [
      nav("Хоол хийх хэрэгсэл", "kool-hiih", 90, [
        nav("Хутга", "hutga", 12),
        nav("Ганбанз", "ganbanz", 9),
      ]),
      nav("Индүү", "indyy", 5),
    ]),
    nav("Цахилгаан", "tsakhilgaan", 60, [
      nav("Миксер", "mikser", 12),
      nav("Блендер", "blender", 8),
    ]),
    nav("Аялал", "ayalal", 5),
    nav("Дагалдах", "dagaldah", 5),
  ];

  it("takes the leaves at every depth, biggest product count first, then by name", () => {
    expect(popularCategories(tree).map((category) => category.name)).toEqual([
      "Миксер",
      "Хутга",
      "Ганбанз",
      "Блендер",
      "Аялал",
      "Дагалдах",
      "Индүү",
    ]);
  });

  it("never returns a category with children", () => {
    const names = popularCategories(tree).map((category) => category.name);
    expect(names).not.toContain("Гал тогоо");
    expect(names).not.toContain("Хоол хийх хэрэгсэл");
    expect(names).not.toContain("Цахилгаан");
  });

  it("caps the list at the limit, ten by default", () => {
    const wide = Array.from({ length: 15 }, (_, index) =>
      nav(`Бараа ${index + 1}`, `baraa-${index + 1}`, 15 - index),
    );
    expect(popularCategories(wide)).toHaveLength(10);
    expect(popularCategories(wide, 3).map((category) => category.name)).toEqual([
      "Бараа 1",
      "Бараа 2",
      "Бараа 3",
    ]);
  });

  it("is empty for an empty tree", () => {
    expect(popularCategories([])).toEqual([]);
  });
});

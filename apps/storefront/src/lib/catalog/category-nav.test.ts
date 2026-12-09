import { describe, expect, it } from "vitest";
import { categoryRailGroups, categoryTrail } from "./category-nav";
import type { CategoryNavNode } from "./types";

// The phone category screen's rail and a category's trail (ARCHITECTURE §10.7): pure helpers over
// the loaded tree, no data access.

function nav(
  name: string,
  slug: string,
  productCount: number,
  children: CategoryNavNode[] = [],
): CategoryNavNode {
  return { name, slug, href: `/categories/${slug}`, productCount, children };
}

// The live shop's top level and its children, as M17.3b's rail shows them.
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

describe("categoryTrail", () => {
  it("finds a top-level category (depth 1)", () => {
    expect(categoryTrail(liveTree, "ayalal").map((node) => node.slug)).toEqual(["ayalal"]);
  });

  it("finds a child (depth 2) with its parent first", () => {
    expect(categoryTrail(liveTree, "ugaalgyn-uruu").map((node) => node.slug)).toEqual([
      "geriin-tavilga",
      "ugaalgyn-uruu",
    ]);
  });

  it("finds a grandchild (depth 3) with every ancestor", () => {
    const deepTree = [
      nav("Цахилгаан хэрэгсэл", "tsakhilgaan", 10, [
        nav("Гал тогооны цахилгаан хэрэгсэл", "gal-togoo-tsakhilgaan", 7, [
          nav("Хөргөгч", "khorgogch", 4),
        ]),
      ]),
    ];
    expect(categoryTrail(deepTree, "khorgogch").map((node) => node.slug)).toEqual([
      "tsakhilgaan",
      "gal-togoo-tsakhilgaan",
      "khorgogch",
    ]);
  });

  it("is empty for an unknown slug", () => {
    expect(categoryTrail(liveTree, "baihgui")).toEqual([]);
  });
});

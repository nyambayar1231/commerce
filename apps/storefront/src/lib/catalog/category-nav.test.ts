import { describe, expect, it } from "vitest";
import { categoryRailGroups } from "./category-nav";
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

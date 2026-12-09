// Navigation helpers over the category tree (ARCHITECTURE §10.7). Pure and dependency-free, so no
// `server-only`. Pages call them and pass the result to `src/ui` as props (§10.3).

import type { CategoryNavNode } from "./types";

/**
 * The groups of the phone category screen's rail, in tree order: for each top-level category, its
 * children; a top-level category without children is a group itself.
 */
export function categoryRailGroups(tree: CategoryNavNode[]): CategoryNavNode[] {
  return tree.flatMap((node) => (node.children.length > 0 ? node.children : [node]));
}

/** Every node without children, at any depth: a category's leaf descendants. */
function leaves(nodes: CategoryNavNode[]): CategoryNavNode[] {
  return nodes.flatMap((node) => (node.children.length === 0 ? [node] : leaves(node.children)));
}

/**
 * The home's popular-category chips (M17.4c): the leaves of the tree at any depth — every node
 * without children, so a top-level category without children counts too — biggest published
 * product count first, then by name (`localeCompare` with "mn"), at most `limit`.
 */
export function popularCategories(tree: CategoryNavNode[], limit = 10): CategoryNavNode[] {
  return leaves(tree)
    .sort((a, b) => b.productCount - a.productCount || a.name.localeCompare(b.name, "mn"))
    .slice(0, limit);
}

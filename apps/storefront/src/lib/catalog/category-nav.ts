// Navigation helpers over the category tree (ARCHITECTURE §10.7). Pure and dependency-free: client
// components import them too, so no `server-only` here and no imports except the view type.

import type { CategoryNavNode } from "./types";

/**
 * The groups of the phone category screen's rail, in tree order: for each top-level category, its
 * children; a top-level category without children is a group itself.
 */
export function categoryRailGroups(tree: CategoryNavNode[]): CategoryNavNode[] {
  return tree.flatMap((node) => (node.children.length > 0 ? node.children : [node]));
}

/**
 * The nodes from the top level down to the category with `slug`, inclusive; `[]` when the slug is
 * not in the tree.
 */
export function categoryTrail(tree: CategoryNavNode[], slug: string): CategoryNavNode[] {
  for (const node of tree) {
    if (node.slug === slug) return [node];
    const below = categoryTrail(node.children, slug);
    if (below.length > 0) return [node, ...below];
  }
  return [];
}

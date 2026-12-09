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

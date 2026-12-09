// Adapted from saleor-storefront: src/ui/sections/category-tile-grid/category-tile-grid.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { CategoryTileView } from "@/lib/content/types";
import { cn } from "@/lib/utils";

// Paper's category tile grid, without images (M4.4, M17.3): the API has no category photos, so
// each tile is a plain text tile on `secondary` — the name in `foreground` and the product count
// (system.md §6), never a gradient or white text on a placeholder. The image branches, the contain
// fit and the column/aspect options are left out: this repo has one home usage.

/** The grid's column layout: 2 columns, 3 from 640px, 4 from 1024px. */
const COLUMNS_CLASS = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";

interface CategoryTileGridProps {
  heading?: string;
  tiles: CategoryTileView[];
  className?: string;
}

/** The home tile grid: top-level categories as name-and-count tiles linking to their pages. */
export function CategoryTileGrid({ heading, tiles, className }: CategoryTileGridProps) {
  const t = useTranslations("plp");
  const headingId = "category-tile-grid-heading";
  return (
    <section
      className={cn("py-section-md", className)}
      aria-labelledby={heading ? headingId : undefined}
    >
      <div className="container-content">
        {heading ? (
          <h2 id={headingId} className="mb-6 text-h2">
            {heading}
          </h2>
        ) : null}
        <ul className={cn("grid list-none gap-3 lg:gap-4", COLUMNS_CLASS)}>
          {tiles.map((tile) => (
            <li key={tile.href}>
              <Link
                href={tile.href}
                className="group flex h-full min-h-24 flex-col justify-between gap-3 rounded-card bg-secondary p-4 outline-hidden focus-visible:ring-2 focus-visible:ring-ring md:min-h-28 md:p-5"
              >
                <h3 className="text-h3 text-foreground break-words transition-colors duration-fast group-hover:text-primary">
                  {tile.name}
                </h3>
                <span className="flex items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {t("productCount", { count: tile.productCount })}
                  </span>
                  <ArrowRight
                    className="h-5 w-5 shrink-0 text-foreground motion-safe:transition-transform md:group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The tile grid island's placeholder: the same band and tile shape, on the white background. */
export function CategoryTileGridSkeleton({
  tileCount = 6,
  className,
}: {
  tileCount?: number;
  className?: string;
}) {
  return (
    <section className={cn("py-section-md", className)} aria-hidden="true">
      <div className="container-content">
        <div className="mb-6 h-7 w-48 animate-pulse rounded bg-muted" />
        <ul className={cn("grid list-none gap-3 lg:gap-4", COLUMNS_CLASS)}>
          {Array.from({ length: tileCount }).map((_, index) => (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: identical static skeleton cells; the index is their only identity and the list never reorders.
              key={index}
              className="min-h-24 animate-pulse rounded-card bg-muted md:min-h-28"
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

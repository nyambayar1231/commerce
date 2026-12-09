import Link from "next/link";
import { useTranslations } from "next-intl";
import type { CategoryNavNode } from "@/lib/catalog/types";

// Direction A's category chips (M17.4c): one row of links to the shop's most stocked leaf
// categories. Names only, no counts (the mockup). The row scrolls sideways on phones, where the
// mockup draws it, and wraps from `md`. The corner lock (§4) makes a chip a 10 px button-like
// link, not a pill.

/** The scrolling row's classes, copied from `plp/category-page-header.tsx` (M17.3d); `md` wraps. */
const ROW_CLASS =
  "-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:flex-wrap md:overflow-visible md:px-0";

const CHIP_CLASS =
  "inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-button bg-secondary px-4 text-sm font-medium text-foreground transition-colors duration-fast hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

interface CategoryChipsProps {
  /** The popular leaf categories, most stocked first; nothing renders for an empty list. */
  categories: CategoryNavNode[];
}

/** The home's category chips: the `nav` is labelled "Түгээмэл ангилал" for assistive tech. */
export function CategoryChips({ categories }: CategoryChipsProps) {
  const t = useTranslations("home");
  if (categories.length === 0) return null;

  return (
    <nav aria-label={t("chipsLabel")} className="container-content mt-3">
      <ul className={ROW_CLASS}>
        {categories.map((category) => (
          <li key={category.slug} className="shrink-0">
            <Link href={category.href} className={CHIP_CLASS}>
              {category.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The chips island's placeholder: five chip-sized bars in the same row, after the skeleton delay. */
export function CategoryChipsSkeleton() {
  return (
    <div aria-hidden="true" className="container-content mt-3 animate-skeleton-delayed opacity-0">
      <ul className={ROW_CLASS}>
        {Array.from({ length: 5 }).map((_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: identical static skeleton cells; the index is their only identity and the list never reorders.
          <li key={index} className="h-11 w-28 shrink-0 animate-pulse rounded-button bg-muted" />
        ))}
      </ul>
    </div>
  );
}

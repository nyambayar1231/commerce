import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { CategoryLinkView, CategoryNavNode } from "@/lib/catalog/types";
import { Breadcrumbs } from "@/ui/components/breadcrumbs";

interface CategoryPageHeaderProps {
  name: string;
  /** The category's ancestors, root first, without the category itself. */
  ancestors: CategoryLinkView[];
  /** The direct child categories, as text tiles with their product counts. */
  subcategories: CategoryNavNode[];
  /**
   * The phones' back link. Left out, it is the last ancestor, or the category screen at the top
   * level. `null` hides it (a page the bottom bar already leads to, like `/products`).
   */
  back?: CategoryLinkView | null;
}

/**
 * A category page's header: back navigation, the page name, and its subcategories as text
 * tiles (system.md §6: the API has no category photos). On phones the way back is one link to the
 * parent; from `md` it is the full breadcrumb trail. No decorative band, so the filter row and the
 * first products sit on the first phone screen.
 */
export function CategoryPageHeader({
  name,
  ancestors,
  subcategories,
  back,
}: CategoryPageHeaderProps) {
  const t = useTranslations("plp");
  const tBreadcrumbs = useTranslations("breadcrumbs");
  const tCategories = useTranslations("categories");
  const parent = ancestors.at(-1);
  const backLink =
    back !== undefined ? back : (parent ?? { name: tCategories("title"), href: "/categories" });

  return (
    <div className="container-content pt-3 pb-4 md:pt-6 md:pb-6">
      {backLink !== null && (
        <Link
          href={backLink.href}
          className="inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground md:hidden"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          {backLink.name}
        </Link>
      )}

      <Breadcrumbs
        items={[{ name: tBreadcrumbs("home"), href: "/" }, ...ancestors, { name }]}
        ariaLabel={tBreadcrumbs("ariaLabel")}
        className="hidden md:block"
      />

      <h1 className="mt-1 text-h1 text-balance break-words md:mt-3">{name}</h1>

      {subcategories.length > 0 ? (
        <nav aria-label={t("childCategories")} className="mt-4">
          <ul className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-4 md:gap-3 md:overflow-visible md:px-0 lg:grid-cols-6">
            {subcategories.map((subcategory) => (
              <li key={subcategory.slug} className="w-36 shrink-0 snap-start md:w-auto">
                <Link
                  href={subcategory.href}
                  className="group flex h-full min-h-16 flex-col justify-between gap-1 rounded-card bg-secondary px-4 py-3 outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="line-clamp-2 break-words text-sm font-semibold text-foreground transition-colors duration-fast group-hover:text-primary">
                    {subcategory.name}
                  </span>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {t("productCount", { count: subcategory.productCount })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}

/** The header island's placeholder: the same wrapper and the final layout's shape. */
export function CategoryPageHeaderSkeleton({ back }: { back?: CategoryLinkView | null }) {
  return (
    <div
      aria-hidden="true"
      className="container-content animate-skeleton-delayed pt-3 pb-4 opacity-0 md:pt-6 md:pb-6"
    >
      {/* The back link is 44px tall (its touch target), so its placeholder row is too. */}
      {back !== null && (
        <div className="flex min-h-11 items-center md:hidden">
          <div className="h-5 w-24 animate-pulse rounded bg-muted" />
        </div>
      )}
      <div className="hidden h-5 w-64 animate-pulse rounded bg-muted md:block" />
      <div className="mt-1 h-8 w-2/3 animate-pulse rounded bg-muted md:mt-3 md:h-10" />
      <ul className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 lg:grid-cols-6">
        {Array.from({ length: 4 }).map((_, index) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: identical static skeleton cells; the index is their only identity and the list never reorders.
            key={index}
            className="w-36 shrink-0 md:w-auto"
          >
            <div className="min-h-16 rounded-card bg-muted" />
          </li>
        ))}
      </ul>
    </div>
  );
}

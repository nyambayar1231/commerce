import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { CategoryTileView } from "@/lib/content/types";
import { ObjectSprite } from "@/ui/weightless/object-sprite";

/**
 * The home's top-level categories as a plain list of large links, each with its drawn object. Under
 * a mouse or the keyboard a row turns lilac.
 */
export function CategoryList({ heading, items }: { heading: string; items: CategoryTileView[] }) {
  const t = useTranslations("plp");
  return (
    <section className="container-wide pt-14 md:pt-20" aria-labelledby="category-list-heading">
      <h2 id="category-list-heading" className="text-h1">
        {heading}
      </h2>
      <ul className="mt-6 md:mt-10">
        {items.map((item) => (
          <li key={item.href} className="border-t border-border last:border-b">
            <Link
              href={item.href}
              className="group -mx-4 flex min-h-16 items-center gap-4 rounded-xl px-4 py-2 outline-hidden transition-colors duration-fast hover:bg-lilac focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:min-h-20"
            >
              <span className="min-w-0 flex-1 text-lg leading-tight font-semibold break-words md:text-2xl">
                {item.name}
              </span>{" "}
              {item.object === null ? null : (
                <ObjectSprite kind={item.object} className="size-12 shrink-0 md:size-16" />
              )}
              <span className="shrink-0 text-sm text-muted-foreground tabular-nums md:w-36 md:text-right">
                {t("productCount", { count: item.productCount })}
              </span>
              <ArrowRight className="hidden size-5 shrink-0 md:block" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The list's placeholder: the same rows, empty, after the skeleton delay. */
export function CategoryListSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="container-wide animate-skeleton-delayed pt-14 opacity-0 md:pt-20"
    >
      <div className="h-10 w-64 animate-pulse rounded bg-muted md:h-20 md:w-120" />
      <div className="mt-6 md:mt-10">
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <div key={row} className="flex min-h-16 items-center border-t border-border md:min-h-20">
            <div className="h-7 w-1/2 animate-pulse rounded bg-muted md:h-12" />
          </div>
        ))}
      </div>
    </div>
  );
}

import type { ProductCardView } from "@/lib/catalog/types";
import { ProductCard } from "@/ui/components/plp/product-card";

// The product page's closing "Төстэй бараа" row (M17.6c, mockup A): the category's other products
// as small cards. On phones it is one row that scrolls sideways; from `lg` a five-column grid.
// The cards carry no button — the page keeps one green button — so the sold-out state is text.

interface SimilarProductsProps {
  heading: string;
  items: ProductCardView[];
}

/** The row/grid shared by the section and its skeleton, so the two can never disagree. */
const LIST_CLASS =
  "-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-x-4 lg:gap-y-8 lg:overflow-visible lg:px-0";

/** One cell: a fixed-width horizontal card on phones, a grid cell from `lg`. */
const CELL_CLASS = "w-40 shrink-0 lg:w-auto";

export function SimilarProducts({ heading, items }: SimilarProductsProps) {
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="similar-products-heading" className="mt-12">
      <h2 id="similar-products-heading" className="text-h2 text-balance">
        {heading}
      </h2>
      <ul className={`mt-3 md:mt-4 ${LIST_CLASS}`}>
        {items.map((item) => (
          <li key={item.id} className={CELL_CLASS}>
            <ProductCard product={item} showAction={false} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The section island's placeholder: the heading bar and five card-shaped cells, same row/grid. */
export function SimilarProductsSkeleton() {
  return (
    <section className="mt-12 animate-skeleton-delayed opacity-0" aria-hidden="true">
      <div className="h-7 w-40 animate-pulse rounded bg-muted" />
      <ul className={`mt-3 md:mt-4 ${LIST_CLASS}`}>
        {Array.from({ length: 5 }).map((_, index) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: identical static skeleton cells; the index is their only identity and the list never reorders.
            key={index}
            className={CELL_CLASS}
          >
            <div className="animate-pulse">
              <div className="aspect-square rounded-card bg-muted" />
              <div className="mt-2 h-6 w-20 rounded bg-muted" />
              <div className="mt-1.5 h-4 w-full rounded bg-muted" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

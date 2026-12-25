import { SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type {
  FilterBarView,
  FilterGroupView,
  ListingParams,
  PriceRangeText,
} from "@/lib/catalog/types";
import { CountBadge, type FilterChoice, FilterChoiceList, FilterPill } from "./filter-pill";
import { STICKY_BAND_CLASS } from "./sticky-band";

const SHEET_ID = "plp-filter-sheet";

/** Whether anything narrows the listing down; the order and the page do not. */
export function hasListingFilters({
  category,
  collection,
  minPrice,
  maxPrice,
}: ListingParams): boolean {
  return [category, collection, minPrice, maxPrice].some((value) => value !== undefined);
}

/** A group with its words: what its button says, its heading and its options. */
interface WordedGroup {
  id: string;
  label: string;
  heading: string;
  count: number;
  choices: FilterChoice[];
}

const GROUP_WORDS = {
  category: { heading: "filterCategory", all: "allCategories" },
  collection: { heading: "filterCollection", all: "allCollections" },
  price: { heading: "filterPrice", all: "allPrices" },
} as const satisfies Record<FilterGroupView["id"], { heading: string; all: string }>;

type PlpWords = ReturnType<typeof useTranslations<"plp">>;

function priceWords(t: PlpWords, { min, max }: PriceRangeText): string {
  if (min !== undefined && max !== undefined) return t("priceBetween", { min, max });
  if (max !== undefined) return t("priceUpTo", { max });
  if (min !== undefined) return t("priceFromUp", { min });
  return t("allPrices");
}

function wordGroup(t: PlpWords, group: FilterGroupView): WordedGroup {
  const words = GROUP_WORDS[group.id];
  const heading = t(words.heading);
  return {
    id: `plp-filter-${group.id}`,
    // A price typed into the address is none of the options, so the button itself names it.
    label: group.customPrice ? priceWords(t, group.customPrice) : heading,
    heading,
    count: group.count,
    choices: group.choices.map(({ key, kind, label, price, href, selected, level }) => ({
      key,
      href,
      selected,
      level,
      label:
        kind === "all"
          ? t(words.all)
          : kind === "price"
            ? priceWords(t, price ?? {})
            : (label ?? ""),
    })),
  };
}

interface FilterBarProps {
  view: FilterBarView;
  filtered: boolean;
  /** Drops the filters and keeps the order. */
  clearHref: string;
  /** Null when the API gave no number. */
  totalCount: number | null;
}

/**
 * Filters on the left, the order on the right. Everything opens as a native popover and every
 * option is a link, so the bar needs no JavaScript in the browser. Its key is the address: a choice
 * makes a new bar, which closes the panel the choice was made in.
 */
export function FilterBar({ view, filtered, clearHref, totalCount }: FilterBarProps) {
  const t = useTranslations("plp");
  const groups = view.groups.map((group) => wordGroup(t, group));
  const active = groups.reduce((sum, group) => sum + group.count, 0);
  return (
    <div key={view.key} className={STICKY_BAND_CLASS}>
      <nav
        aria-label={t("filters")}
        className="container-wide flex items-center justify-between gap-4 py-4"
      >
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" popoverTarget={SHEET_ID} className="lg:hidden">
            <SlidersHorizontal aria-hidden="true" />
            {t("filters")}
            {active > 0 && <CountBadge count={active} />}
          </Button>
          {groups.map((group) => (
            <FilterPill key={group.id} {...group} className="hidden lg:block" />
          ))}
          {filtered && (
            <Link
              href={clearHref}
              className="hidden min-h-11 items-center px-1 text-sm text-primary underline underline-offset-4 hover:text-primary/90 lg:inline-flex"
            >
              {t("clearFilters")}
            </Link>
          )}
        </div>
        <div className="flex items-center gap-3">
          {totalCount !== null && (
            <p className="hidden text-sm whitespace-nowrap text-muted-foreground sm:block">
              {t("productCount", { count: totalCount })}
            </p>
          )}
          <FilterPill
            id="plp-filter-sort"
            label={t("sortLabel")}
            heading={t("sortLabel")}
            count={0}
            choices={view.sortChoices.map(({ sort, href, selected }) => ({
              key: sort,
              label: t(`sortOptions.${sort}`),
              href,
              selected,
            }))}
            className="shrink-0"
          />
        </div>
      </nav>
      <FilterSheet groups={groups} clearHref={filtered ? clearHref : null} />
    </div>
  );
}

/** All the filters in a drawer on the left, where the separate buttons do not fit. */
function FilterSheet({ groups, clearHref }: { groups: WordedGroup[]; clearHref: string | null }) {
  const t = useTranslations("plp");
  return (
    <div
      id={SHEET_ID}
      popover="auto"
      role="dialog"
      aria-label={t("filters")}
      className="m-0 h-dvh max-h-dvh w-70 max-w-[85vw] flex-col rounded-r-card border-0 bg-background p-0 text-foreground shadow-overlay backdrop:bg-foreground/50 open:flex lg:hidden"
    >
      <header className="flex items-center justify-between border-b border-border p-4">
        <h2 className="text-h3">{t("filters")}</h2>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          popoverTarget={SHEET_ID}
          popoverTargetAction="hide"
          aria-label={t("closeFilters")}
        >
          <X aria-hidden="true" />
        </Button>
      </header>
      <div className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
        {groups.map((group) => (
          <section key={group.id} className="px-2 py-4">
            <h3 className="mb-2 px-2 text-sm font-semibold text-foreground">{group.heading}</h3>
            <FilterChoiceList choices={group.choices} />
          </section>
        ))}
      </div>
      {clearHref !== null && (
        <footer className="border-t border-border p-4">
          <Button asChild variant="outline" className="w-full">
            <Link href={clearHref}>{t("clearFilters")}</Link>
          </Button>
        </footer>
      )}
    </div>
  );
}

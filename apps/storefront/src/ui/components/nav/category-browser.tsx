"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Tabs } from "radix-ui";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CategoryNavNode } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

// The shop's category screen (direction A, the owner's mockup): a grey rail of the tree's groups
// and, beside it, the selected group's "Бүгдийг үзэх" row first (research finding 7), then its
// subcategories with their product counts. Radix Tabs gives the rail its arrow-key roving focus
// and the panel its ARIA wiring; the selected group lives in the URL hash, so Back from a
// category page returns to the same group.

/** One row of the panel, the view-all link and the subcategory links alike (touch-sized). */
const ROW_CLASS =
  "flex min-h-13 items-center gap-3 border-b border-border py-2 text-base transition-colors duration-fast hover:text-primary outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

/**
 * One rail item: the group's full name, wrapping, green and bold when selected. Phones: a white
 * item on the grey rail, joined to the white panel (the mockup). From `md` the rail is a plain
 * list and the selected item sits on grey, so it never blends into the white page.
 */
const TRIGGER_CLASS =
  "flex min-h-15 items-center px-3 py-2 text-left text-sm font-medium text-muted-foreground break-words transition-colors duration-fast hover:text-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-[state=active]:bg-background data-[state=active]:font-semibold data-[state=active]:text-primary md:min-h-11 md:rounded-button md:data-[state=active]:bg-secondary";

/** The rail: a grey column flush with the screen edge on phones, a plain list from `md`. */
const RAIL_CLASS =
  "flex w-30 shrink-0 flex-col bg-secondary md:w-64 md:gap-1 md:self-start md:bg-transparent";

/**
 * The group's slug in `location.hash`, or null when there is none, it is not one of the groups,
 * or it is not valid URI-encoded text. The hash is the rail's selection, nothing else.
 */
function slugFromHash(groups: CategoryNavNode[]): string | null {
  const raw = window.location.hash.slice(1);
  if (raw === "") return null;
  let slug: string;
  try {
    slug = decodeURIComponent(raw);
  } catch {
    return null;
  }
  return groups.some((group) => group.slug === slug) ? slug : null;
}

/**
 * The category screen: a rail of the tree's groups on the left, the selected group's rows on the
 * right. Starts at the first group (or the one the URL hash names) and writes each selection back
 * to the hash without a navigation.
 */
export function CategoryBrowser({ groups }: { groups: CategoryNavNode[] }) {
  const t = useTranslations("nav");
  const categories = useTranslations("categories");
  const [active, setActive] = useState<string>(groups[0]?.slug ?? "");

  // The hash is only readable on the client; a group named there wins over the first one.
  useEffect(() => {
    const fromHash = slugFromHash(groups);
    if (fromHash !== null) setActive(fromHash);
  }, [groups]);

  function select(slug: string) {
    setActive(slug);
    window.history.replaceState(null, "", `#${slug}`);
  }

  if (groups.length === 0) {
    return (
      <div className="container-content py-8">
        <p className="text-muted-foreground">{categories("empty")}</p>
        <Button asChild className="mt-4">
          <Link href="/products">{t("allProducts")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <Tabs.Root
      value={active}
      onValueChange={select}
      orientation="vertical"
      className="flex md:container-content md:gap-6"
    >
      <Tabs.List aria-label={categories("railLabel")} className={RAIL_CLASS}>
        {groups.map((group) => (
          <Tabs.Trigger key={group.slug} value={group.slug} className={TRIGGER_CLASS}>
            {group.name}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {groups.map((group) => (
        <Tabs.Content
          key={group.slug}
          value={group.slug}
          className="min-w-0 flex-1 px-4 pb-6 outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring md:px-0"
        >
          <h2 className="pt-3 text-h3 md:pt-0">{group.name}</h2>
          <ul className="mt-2">
            <li>
              {/* The group's name is a hidden prefix, not an aria-label, so the accessible name
                  still holds the visible text and count (WCAG 2.5.3, axe label-content-name). */}
              <Link href={group.href} className={cn(ROW_CLASS, "font-semibold text-primary")}>
                <span className="min-w-0 flex-1">
                  <span className="sr-only">{t("viewAllScope", { label: group.name })}</span>{" "}
                  {t("viewAll")}
                </span>{" "}
                <span className="text-sm text-muted-foreground tabular-nums">
                  {group.productCount}
                </span>
              </Link>
            </li>
            {group.children.map((child) => (
              <li key={child.slug}>
                <Link href={child.href} className={ROW_CLASS}>
                  <span className="min-w-0 flex-1 break-words">{child.name}</span>{" "}
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {child.productCount}
                  </span>
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}

/**
 * The category screen's placeholder: the same frame at the same widths (the grey rail with five
 * rows, the panel's heading and six rows), so the data swaps in without a layout shift. The delay
 * (`animate-skeleton-delayed`) keeps a fast, cached load from flashing it.
 */
export function CategoryBrowserSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex animate-skeleton-delayed opacity-0 md:container-content md:gap-6"
    >
      <div className={RAIL_CLASS}>
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="min-h-15 px-3 py-2 md:min-h-11">
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
      <div className="min-w-0 flex-1 px-4 pb-6 md:px-0">
        <div className="pt-3 md:pt-0">
          <div className="h-5 w-40 animate-pulse rounded bg-muted" />
        </div>
        <div className="mt-2">
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="flex min-h-13 items-center border-b border-border py-2">
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

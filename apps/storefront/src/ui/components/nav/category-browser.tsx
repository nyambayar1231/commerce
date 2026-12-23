"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Tabs } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CategoryNavNode } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

// The shop's category screen (direction A, the owner's mockup): a rail of the tree's groups
// and, beside it, the selected group's "Бүгдийг үзэх" row first (research finding 7), then its
// subcategories with their product counts. Radix Tabs gives the rail its arrow-key roving focus
// and the panel its ARIA wiring; the selected group lives in the URL hash, so Back from a
// category page returns to the same group.

/** One row of the panel, the view-all link and the subcategory links alike (touch-sized). */
const ROW_CLASS =
  "flex min-h-13 items-center gap-3 border-b border-border py-2 text-base transition-colors duration-fast hover:text-primary outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

/**
 * One rail item: the group's full name, wrapping; the selected one is violet on a white (from `md`
 * grey) rounded shape. The weight never changes, so selecting can't rewrap a name and move the rest.
 */
const TRIGGER_CLASS =
  "flex min-h-13 items-center rounded-button px-3 py-2 text-left text-sm font-medium text-muted-foreground break-words transition-colors duration-base hover:text-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-[state=active]:bg-card data-[state=active]:text-primary in-data-pointer:focus-visible:ring-0 md:min-h-11 md:data-[state=active]:bg-secondary";

/**
 * Phones: the screen is at least one viewport tall whatever the group holds, so choosing a group
 * never moves the footer into view or changes the rail's line.
 */
const FRAME_CLASS = "flex min-h-svh md:min-h-0 md:container-content md:gap-6";

/** The rail's column: only a thin line on phones, as tall as the frame; nothing from `md`. */
const RAIL_COLUMN_CLASS = "w-32 shrink-0 border-r border-border px-1 md:w-64 md:border-r-0 md:px-0";

/** The rail itself stays in view while a long group scrolls. */
const RAIL_CLASS = "sticky top-0 flex flex-col gap-1 py-2 md:static md:py-0";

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
  const frame = useRef<HTMLDivElement>(null);

  // The hash is only readable on the client; a group named there wins over the first one.
  useEffect(() => {
    const fromHash = slugFromHash(groups);
    if (fromHash !== null) setActive(fromHash);
  }, [groups]);

  function select(slug: string) {
    setActive(slug);
    window.history.replaceState(null, "", `#${slug}`);
    // The rail follows a long list down; the next group must still open at its heading.
    if (frame.current && frame.current.getBoundingClientRect().top < 0) {
      frame.current.scrollIntoView({ block: "start" });
    }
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
      className={FRAME_CLASS}
      ref={frame}
      // Radix focuses the tapped tab itself, which the browser then takes for keyboard focus and
      // outlines. `data-pointer` hides the ring until a key is pressed.
      onPointerDownCapture={(event) => {
        event.currentTarget.dataset.pointer = "";
      }}
      onKeyDownCapture={(event) => {
        delete event.currentTarget.dataset.pointer;
      }}
    >
      <div className={RAIL_COLUMN_CLASS}>
        <Tabs.List aria-label={categories("railLabel")} className={RAIL_CLASS}>
          {groups.map((group) => (
            <Tabs.Trigger key={group.slug} value={group.slug} className={TRIGGER_CLASS}>
              {group.name}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </div>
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
 * The category screen's placeholder: the same frame at the same widths (the rail with five
 * rows, the panel's heading and six rows), so the data swaps in without a layout shift. The delay
 * (`animate-skeleton-delayed`) keeps a fast, cached load from flashing it.
 */
export function CategoryBrowserSkeleton() {
  return (
    <div aria-hidden="true" className={cn(FRAME_CLASS, "animate-skeleton-delayed opacity-0")}>
      <div className={RAIL_COLUMN_CLASS}>
        <div className={RAIL_CLASS}>
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="min-h-13 px-3 py-2 md:min-h-11">
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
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

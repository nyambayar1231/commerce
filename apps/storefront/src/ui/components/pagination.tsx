// Adapted from saleor-storefront: src/ui/components/pagination.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PaginationProps {
  /** `?before=<startCursor>` with the filters kept, or null when no page is before this one. */
  previousHref: string | null;
  /** `?after=<endCursor>` with the filters kept, or null when no page is after this one. */
  nextHref: string | null;
}

/**
 * Cursor pagination as previous/next links inside a labelled nav. Rendered as a server
 * component: the island builds both hrefs, and a direction without a page is a disabled span
 * (a button's `aria-disabled:` styles on a non-link), not a link. Hidden when there is only one page.
 */
export function Pagination({ previousHref, nextHref }: PaginationProps) {
  const t = useTranslations("pagination");
  if (previousHref === null && nextHref === null) return null;

  const linkClassName = buttonVariants({ variant: "outline" });
  // The button greys a link out through `[a]:aria-disabled`; a span needs the same look itself.
  const disabledClassName = cn(
    linkClassName,
    "aria-disabled:pointer-events-none aria-disabled:bg-muted aria-disabled:text-muted-foreground",
  );

  return (
    <nav className="flex items-center justify-center gap-x-4 px-4 pt-12" aria-label={t("label")}>
      {previousHref === null ? (
        <span aria-disabled="true" className={disabledClassName}>
          {t("previous")}
        </span>
      ) : (
        <Button asChild variant="outline">
          <Link href={previousHref} rel="prev">
            {t("previous")}
          </Link>
        </Button>
      )}

      {nextHref === null ? (
        <span aria-disabled="true" className={disabledClassName}>
          {t("next")}
        </span>
      ) : (
        <Button asChild variant="outline">
          <Link href={nextHref} rel="next">
            {t("next")}
          </Link>
        </Button>
      )}
    </nav>
  );
}

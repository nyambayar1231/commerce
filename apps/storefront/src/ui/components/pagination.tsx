import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PaginationProps {
  /** Full cursor URL with the current filters kept, or null when there is no page. */
  previousHref: string | null;
  nextHref: string | null;
}

/** Cursor pagination for listings, search and account orders. */
export function Pagination({ previousHref, nextHref }: PaginationProps) {
  const t = useTranslations("pagination");
  const disabledClass = "pointer-events-none bg-muted text-muted-foreground";

  if (previousHref === null && nextHref === null) return null;

  return (
    <nav aria-label={t("label")} className="flex items-center justify-center gap-4 pt-12">
      {previousHref !== null ? (
        <Button asChild variant="outline">
          <Link href={previousHref} rel="prev">
            {t("previous")}
          </Link>
        </Button>
      ) : (
        <span
          aria-disabled="true"
          className={cn(buttonVariants({ variant: "outline" }), disabledClass)}
        >
          {t("previous")}
        </span>
      )}
      {nextHref !== null ? (
        <Button asChild variant="outline">
          <Link href={nextHref} rel="next">
            {t("next")}
          </Link>
        </Button>
      ) : (
        <span
          aria-disabled="true"
          className={cn(buttonVariants({ variant: "outline" }), disabledClass)}
        >
          {t("next")}
        </span>
      )}
    </nav>
  );
}

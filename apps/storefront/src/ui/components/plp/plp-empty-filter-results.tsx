import Link from "next/link";
import { useTranslations } from "next-intl";

/** The filters match nothing; unlike an empty shop, this has a way out. */
export function PlpEmptyFilterResults({ clearHref }: { clearHref: string }) {
  const t = useTranslations("plp");
  return (
    <div className="py-12 text-center">
      <p className="text-muted-foreground">{t("noMatchingFilters")}</p>
      <Link
        href={clearHref}
        className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4 hover:text-primary/90"
      >
        {t("clearFilters")}
      </Link>
    </div>
  );
}

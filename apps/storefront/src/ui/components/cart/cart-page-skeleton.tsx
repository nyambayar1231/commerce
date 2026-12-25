import { useTranslations } from "next-intl";

/** The cart page before its cart: the real title, then two rows and the summary box in grey. */
export function CartPageSkeleton() {
  const t = useTranslations("cart");
  return (
    <>
      <h1 className="mt-8 text-h1 text-balance text-foreground">{t("title")}</h1>
      <div aria-hidden="true" className="mt-12 animate-pulse">
        <div className="divide-y divide-border border-y border-border">
          {["first", "second"].map((row) => (
            <div key={row} className="flex gap-4 py-4">
              <div className="size-24 shrink-0 rounded-card bg-muted sm:size-32" />
              <div className="min-w-0 flex-1">
                <div className="h-5 w-48 max-w-full rounded bg-muted" />
                <div className="mt-2 h-4 w-32 rounded bg-muted" />
                <div className="mt-3 flex items-center justify-between">
                  <div className="h-11 w-32 rounded-button bg-muted" />
                  <div className="h-5 w-16 rounded bg-muted" />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-12 h-20 rounded-card bg-muted" />
      </div>
    </>
  );
}

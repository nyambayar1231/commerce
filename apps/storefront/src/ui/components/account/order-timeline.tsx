import { useTranslations } from "next-intl";
import type { TimelineEntryView } from "@/lib/account/types";
import { cn } from "@/lib/utils";

export function OrderTimeline({ entries }: { entries: TimelineEntryView[] }) {
  const t = useTranslations("orders");
  if (entries.length === 0) return null;

  return (
    <section className="rounded-card border border-border">
      <div className="border-b border-border px-5 py-4">
        <h2 className="text-sm font-semibold">{t("timeline")}</h2>
      </div>
      <div className="px-5 py-4">
        <div className="relative ml-3">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-border" />
          <ol>
            {entries.map((entry, index) => (
              <li key={`${entry.kind}-${entry.iso}`} className="relative pb-6 pl-6 last:pb-0">
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-1 left-0 size-2.5 -translate-x-1/2 rounded-full ring-2 ring-background",
                    index === 0 ? "bg-primary" : "bg-muted-foreground/40",
                  )}
                />
                <p
                  className={cn(
                    "text-sm",
                    index === 0
                      ? "font-semibold text-foreground"
                      : "font-medium text-muted-foreground",
                  )}
                >
                  {t(`timelineEntry.${entry.kind}`)}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {entry.kind === "fulfilled"
                    ? t("timelineEntry.fulfilledDescription", { count: entry.itemCount })
                    : t(`timelineEntry.${entry.kind}Description`)}
                </p>
                {entry.kind === "fulfilled" && entry.trackingNumber !== "" ? (
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {t("timelineEntry.tracking", { number: entry.trackingNumber })}
                  </p>
                ) : null}
                <p className="mt-0.5 text-sm text-muted-foreground">
                  <time dateTime={entry.iso}>{entry.label}</time>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

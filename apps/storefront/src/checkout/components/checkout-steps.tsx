"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { type CheckoutStep, STEPS } from "@/checkout/types";
import { cn } from "@/lib/utils";

/** The checkout progress in the header; it reads only the URL. */
export function CheckoutSteps({ variant }: { variant: "desktop" | "mobile" }) {
  const t = useTranslations("checkout.steps");
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (pathname !== "/checkout") return null;

  const requested = searchParams.get("step");
  const found = STEPS.indexOf(requested as CheckoutStep);
  const currentIndex = found === -1 ? 0 : found;
  const currentStep = STEPS[currentIndex] ?? "contact";

  if (variant === "mobile") {
    return (
      <nav aria-label={t("ariaLabel")} className="mt-3 md:hidden">
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="text-muted-foreground">
            {t("stepOf", { step: currentIndex + 1, total: STEPS.length })}
          </span>
          <span aria-current="step" className="font-medium text-foreground">
            {t(currentStep)}
          </span>
        </div>
        <div aria-hidden="true" className="mt-2 h-1 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </nav>
    );
  }

  return (
    <nav aria-label={t("ariaLabel")} className="hidden items-center gap-2 md:flex">
      <ol className="flex items-center">
        {STEPS.map((step, index) => {
          const completed = index < currentIndex;
          const current = index === currentIndex;
          const badgeClass = cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-medium",
            index <= currentIndex
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-muted-foreground",
          );
          const labelClass = cn(
            "text-sm",
            current ? "font-medium text-foreground" : "",
            !current && completed ? "text-foreground" : "",
            !completed && !current ? "text-muted-foreground" : "",
          );
          const content = (
            <>
              <span className={badgeClass}>
                {completed ? <Check className="size-3.5" aria-hidden="true" /> : index + 1}
              </span>
              <span className={labelClass}>{t(step)}</span>
            </>
          );

          return (
            <li key={step} className="flex items-center">
              {completed ? (
                <Link href={`/checkout?step=${step}`} className="flex min-h-11 items-center gap-2">
                  {content}
                </Link>
              ) : (
                <span
                  aria-current={current ? "step" : undefined}
                  className="flex items-center gap-2"
                >
                  {content}
                </span>
              )}
              {index < STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn("mx-4 h-px w-8", completed ? "bg-primary" : "bg-border")}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

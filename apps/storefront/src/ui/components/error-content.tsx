"use client";

import { AlertCircle, ArrowLeft, Home, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export interface ErrorContentProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/** The route error boundary: no message or stack, only the digest when there is one. */
export function ErrorContent({ error, reset }: ErrorContentProps) {
  const t = useTranslations("error");

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mx-auto max-w-md">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="size-8" />
        </div>
        <h1 className="mb-2 text-balance text-h1 text-foreground">{t("title")}</h1>
        <p className="mb-8 text-muted-foreground">{t("description")}</p>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button type="button" onClick={reset}>
            <RefreshCw className="size-4" aria-hidden="true" />
            {t("retry")}
          </Button>
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="size-4" aria-hidden="true" />
              {t("goHome")}
            </Link>
          </Button>
        </div>
        <button
          type="button"
          onClick={() => window.history.back()}
          className="mt-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors duration-fast hover:text-foreground"
        >
          <ArrowLeft className="size-3" aria-hidden="true" />
          {t("goBack")}
        </button>
        {error.digest ? (
          <p className="mt-8 text-xs text-muted-foreground/60">
            {t("errorId", { digest: error.digest })}
          </p>
        ) : null}
      </div>
    </div>
  );
}

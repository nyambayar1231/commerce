"use client";

import "@/styles/brand.css";
import "@/app/globals.css";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { onest } from "@/lib/fonts";

/** The root error boundary; it replaces the crashed root layout, so it renders its own html/body. */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="mn" className={`${onest.variable} min-h-dvh`}>
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-16 text-center">
          <div className="mx-auto max-w-md">
            <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="size-8" aria-hidden="true" />
            </div>
            <h1 className="mb-2 text-balance text-h1">Алдаа гарлаа</h1>
            <p className="mb-8 text-muted-foreground">Хуудсыг ачаалахад алдаа гарлаа.</p>
            <Button type="button" onClick={reset}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Дахин оролдох
            </Button>
          </div>
        </main>
      </body>
    </html>
  );
}

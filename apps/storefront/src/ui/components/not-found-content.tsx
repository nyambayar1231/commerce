// Adapted from saleor-storefront: src/ui/components/not-found-content.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { Home } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { FloorShadow } from "@/ui/weightless/floor-shadow";
import { ObjectSprite } from "@/ui/weightless/object-sprite";

/** Shared 404 UI for `not-found.tsx` boundaries. */
export function NotFoundContent() {
  const t = useTranslations("notFound");
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16">
      <div className="mx-auto max-w-2xl text-center">
        <ObjectSprite kind="toaster" eager className="bob mx-auto size-48" />
        <FloorShadow className="mx-auto mt-3 mb-8 w-28" />
        <h1 className="mb-2 text-balance text-h1 text-foreground">{t("title")}</h1>

        <p className="mb-8 text-muted-foreground">{t("description")}</p>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href="/">
              <Home className="size-4" />
              {t("goHome")}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

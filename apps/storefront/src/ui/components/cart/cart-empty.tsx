"use client";

// Adapted from saleor-storefront: src/ui/components/cart/cart-drawer.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { FloorShadow } from "@/ui/weightless/floor-shadow";
import { ObjectSprite } from "@/ui/weightless/object-sprite";
import { useCartUI } from "./cart-context";

/** The empty cart and the "cart unavailable" notice: a message and a way on. */
export function CartMessage({ kind }: { kind: "empty" | "unavailable" }) {
  const t = useTranslations("cart");
  const { close } = useCartUI();

  return (
    <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
      <ObjectSprite kind="kettle" className="bob size-32" />
      <FloorShadow className="mt-2 mb-5 w-20" />
      <p className="mb-2 text-lg font-medium">
        {kind === "empty" ? t("emptyTitle") : t("unavailableTitle")}
      </p>
      <p className="mb-6 text-sm text-muted-foreground">
        {kind === "empty" ? t("emptyBody") : t("unavailableBody")}
      </p>
      {kind === "empty" && (
        <Button asChild>
          <Link href="/products" onClick={close}>
            {t("browseProducts")}
          </Link>
        </Button>
      )}
    </div>
  );
}

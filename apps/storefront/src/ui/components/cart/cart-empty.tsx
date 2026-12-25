"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { FloorShadow } from "@/ui/weightless/floor-shadow";
import { ObjectSprite } from "@/ui/weightless/object-sprite";
import { useCartUI } from "./cart-context";

/**
 * What the drawer and the cart page show instead of lines. "Unavailable" means the cart could not
 * be read, which is not an empty cart: it says so and does not send the shopper off to browse.
 */
export function CartMessage({ kind }: { kind: "empty" | "unavailable" }) {
  const t = useTranslations("cart");
  const { close } = useCartUI();
  const empty = kind === "empty";
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
      <ObjectSprite kind="kettle" className="bob size-32" />
      <FloorShadow className="mt-2 mb-5 w-20" />
      <p className="mb-2 text-lg font-medium">{t(empty ? "emptyTitle" : "unavailableTitle")}</p>
      <p className="mb-6 text-sm text-muted-foreground">
        {t(empty ? "emptyBody" : "unavailableBody")}
      </p>
      {empty && (
        <Button asChild>
          <Link href="/products" onClick={close}>
            {t("browseProducts")}
          </Link>
        </Button>
      )}
    </div>
  );
}

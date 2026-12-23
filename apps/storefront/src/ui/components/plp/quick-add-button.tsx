"use client";

// Adapted from saleor-storefront: src/ui/components/plp/quick-add-overlay.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AddToCartAction } from "@/lib/cart/types";
import { cn } from "@/lib/utils";
import { useAddToCart } from "@/ui/components/cart/use-add-to-cart";

interface QuickAddButtonProps {
  variantId: string;
  productName: string;
  /** The `addToCart` Server Action, passed down from the page through the grid. */
  addAction: AddToCartAction;
}

/**
 * The card's quick-add button : a quiet full-width button in the card's flow, always
 * visible (phones have no hover). Adds one item, opens the drawer on success and shows the reason
 * in a line under the button on a failure. It sits beside the card's links, never inside one.
 */
export function QuickAddButton({ variantId, productName, addAction }: QuickAddButtonProps) {
  const t = useTranslations("plp");
  const tCart = useTranslations("cart");
  const { add, pending, error } = useAddToCart(addAction);

  return (
    <>
      <Button
        variant="secondary"
        className={cn("mt-3 w-full", pending && "cursor-wait opacity-70")}
        type="button"
        // Not `disabled` while pending: a disabled button loses focus, and the drawer that opens
        // next returns focus to the element that had it.
        aria-disabled={pending}
        aria-busy={pending}
        aria-label={t("quickAddLabel", { name: productName })}
        onClick={() => add(variantId)}
      >
        {pending ? t("quickAdding") : t("quickAdd")}
      </Button>
      <p
        role="status"
        aria-live="polite"
        className={error === null ? undefined : "mt-1 text-xs text-destructive"}
      >
        {error === null ? null : tCart(`errors.${error}`)}
      </p>
    </>
  );
}

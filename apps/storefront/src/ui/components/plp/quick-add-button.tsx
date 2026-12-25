"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AddToCartAction } from "@/lib/cart/types";
import { useAddToCart } from "@/ui/components/cart/use-add-to-cart";

interface QuickAddButtonProps {
  variantId: string;
  productName: string;
  addAction: AddToCartAction;
}

/** Puts one of a single-variant product in the cart, straight from its card. */
export function QuickAddButton({ variantId, productName, addAction }: QuickAddButtonProps) {
  const t = useTranslations("plp");
  const tCart = useTranslations("cart");
  const { add, pending, error } = useAddToCart(addAction);
  return (
    <>
      {/* Never `disabled` while adding: that would drop the focus the drawer gives back later. */}
      <Button
        type="button"
        variant="secondary"
        aria-label={t("quickAddLabel", { name: productName })}
        aria-disabled={pending}
        aria-busy={pending}
        onClick={() => add(variantId)}
        className="mt-3 w-full aria-busy:cursor-wait aria-busy:opacity-70"
      >
        {t(pending ? "quickAdding" : "quickAdd")}
      </Button>
      <p role="status" aria-live="polite" className={error ? "mt-1 text-xs text-destructive" : ""}>
        {error && tCart(`errors.${error}`)}
      </p>
    </>
  );
}

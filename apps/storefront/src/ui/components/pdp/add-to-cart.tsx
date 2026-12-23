// Adapted from saleor-storefront: src/ui/components/pdp/add-to-cart.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AddToCartAction } from "@/lib/cart/types";
import { cn } from "@/lib/utils";
import { useAddToCart } from "@/ui/components/cart/use-add-to-cart";

/** The add-to-cart button's three states, Paper's set: nothing chosen, sold out, ready. */
export type AddToCartState = "chooseVariant" | "outOfStock" | "ready";

interface AddToCartButtonProps {
  state: AddToCartState;
  /** The variant the action adds; null while nothing is chosen. */
  variantId: string | null;
  /** The `addToCart` Server Action, passed down from the page. */
  addAction: AddToCartAction;
  className?: string;
  /** Classes of the message under the button (the buy bar floats it above the bar). */
  messageClassName?: string;
}

/**
 * The add-to-cart button, Paper's three states (choose a variant / out of stock / add to cart).
 * Only a chosen, buyable variant enables it; one click adds one item, opens the cart drawer on
 * success and shows the API's reason under the button when it fails. No quantity input.
 */
export function AddToCartButton({
  state,
  variantId,
  addAction,
  className,
  messageClassName,
}: AddToCartButtonProps) {
  const t = useTranslations("pdp");
  const tCart = useTranslations("cart");
  const { add, pending, error } = useAddToCart(addAction);
  const label =
    state === "chooseVariant"
      ? t("selectVariant")
      : state === "outOfStock"
        ? t("outOfStock")
        : pending
          ? t("adding")
          : t("addToCart");

  return (
    <>
      <Button
        type="button"
        size="lg"
        disabled={state !== "ready" || variantId === null}
        // Not `disabled` while pending: a disabled button loses focus, and the drawer that opens
        // next returns focus to the element that had it.
        aria-disabled={pending}
        aria-busy={pending}
        onClick={() => variantId !== null && add(variantId)}
        data-variant-id={variantId ?? undefined}
        className={cn(className, pending && "cursor-wait opacity-70")}
      >
        {label}
      </Button>
      <p
        role="status"
        aria-live="polite"
        className={cn("text-sm text-destructive empty:mb-0", messageClassName)}
      >
        {error === null ? null : tCart(`errors.${error}`)}
      </p>
    </>
  );
}

interface AddToCartProps {
  buttonState: AddToCartState;
  variantId: string | null;
  addAction: AddToCartAction;
}

/**
 * The buy box's purchase block (M17.6a): only the add-to-cart button and its status line. The
 * price is the page's price island and the stock is the facts box. Below `md` the phone buy bar
 * is the button instead (M17.6b), so this one is hidden there.
 */
export function AddToCart({ buttonState, variantId, addAction }: AddToCartProps) {
  return (
    <div className="hidden md:block">
      <AddToCartButton
        state={buttonState}
        variantId={variantId}
        addAction={addAction}
        className="w-full"
      />
    </div>
  );
}

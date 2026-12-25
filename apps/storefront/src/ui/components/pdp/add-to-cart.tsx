"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AddToCartAction } from "@/lib/cart/types";
import { cn } from "@/lib/utils";
import { useAddToCart } from "@/ui/components/cart/use-add-to-cart";

export type AddToCartState = "chooseVariant" | "outOfStock" | "ready";

interface AddToCartButtonProps {
  state: AddToCartState;
  variantId: string | null;
  addAction: AddToCartAction;
  className?: string;
  messageClassName?: string;
}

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
  const blocked = state !== "ready" || variantId === null;

  return (
    <>
      <Button
        type="button"
        size="lg"
        disabled={blocked}
        aria-disabled={pending ? true : undefined}
        aria-busy={pending ? true : undefined}
        data-variant-id={variantId ?? undefined}
        onClick={() => {
          if (state === "ready" && variantId !== null) add(variantId);
        }}
        className={cn(pending && "cursor-wait opacity-70", className)}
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

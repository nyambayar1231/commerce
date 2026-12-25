"use client";

import type { AddToCartAction } from "@/lib/cart/types";
import { AddToCartButton, type AddToCartState } from "./add-to-cart";

interface BuyBarProps {
  price: string;
  buttonState: AddToCartState;
  variantId: string | null;
  addAction: AddToCartAction;
}

export function BuyBar({ price, buttonState, variantId, addAction }: BuyBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 h-[var(--bottom-bar-height)] border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="container-content flex h-full items-center gap-3 py-2">
        <p className="shrink-0 text-xl font-bold tabular-nums text-foreground">{price}</p>
        <AddToCartButton
          state={buttonState}
          variantId={variantId}
          addAction={addAction}
          className="min-w-0 flex-1 whitespace-normal px-3 leading-tight"
          messageClassName="absolute inset-x-0 bottom-full border-t border-border bg-background px-4 py-1"
        />
      </div>
    </div>
  );
}

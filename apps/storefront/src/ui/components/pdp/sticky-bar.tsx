// Adapted from saleor-storefront: src/ui/components/pdp/sticky-bar.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

"use client";

import type { AddToCartAction } from "@/lib/cart/types";
import type { AddToCartState } from "./add-to-cart";
import { AddToCartButton } from "./add-to-cart";

interface BuyBarProps {
  /** The selected variant's price, or the range while nothing is chosen. */
  price: string;
  buttonState: AddToCartState;
  variantId: string | null;
  addAction: AddToCartAction;
}

/**
 * The phone buy bar (M17.6b): always visible below `md` in the tab bar's box, which the page's
 * wrapper leaves empty by carrying `data-hide-bottom-bar` (see
 * `src/app/(main)/products/[slug]/page.tsx` and `nav/bottom-bar.tsx`). Price on the left, the
 * add-to-cart button on the right; no name (it is on the page above). It renders inside the buy
 * box's form, so its button shares the form and the add-to-cart action. From `md` the buy box's
 * inline button is the action.
 */
export function BuyBar({ price, buttonState, variantId, addAction }: BuyBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 h-(--bottom-bar-height) border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="container-content flex h-full items-center gap-3 py-2">
        <p className="shrink-0 text-xl font-bold tabular-nums text-foreground">{price}</p>
        <AddToCartButton
          state={buttonState}
          variantId={variantId}
          addAction={addAction}
          // On a narrow phone a long label ("Хувилбар сонгоно уу") wraps instead of leaving the screen.
          className="min-w-0 flex-1 whitespace-normal px-3 leading-tight"
          messageClassName="absolute bottom-full inset-x-0 border-t border-border bg-background px-4 py-1"
        />
      </div>
    </div>
  );
}

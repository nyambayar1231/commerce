// Adapted from saleor-storefront: src/ui/components/pdp/variant-selection/variant-section-fallback.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { Button } from "@/components/ui/button";

interface BuyBoxFallbackProps {
  selectVariantLabel: string;
  /** The range price, for the phone buy bar's frame. */
  price: string;
}

/**
 * The buy box island's Suspense fallback: the facts box's outline and the disabled "choose a
 * variant" button, so the streamed buy box does not read as a stall. The price waits in its own
 * island's fallback (M17.6a). Below `md` the inline button is hidden and this renders the phone
 * buy bar's frame instead (M17.6b: same box and range price), so the bottom of the screen never
 * jumps or shows nothing. A server component: the button uses no hooks, so the fallback needs no
 * JavaScript of its own.
 */
export function BuyBoxFallback({ selectVariantLabel, price }: BuyBoxFallbackProps) {
  return (
    <div className="order-4 mt-2 flex flex-col gap-6" aria-busy="true">
      <div className="animate-pulse rounded-card border border-border p-4" aria-hidden="true">
        <div className="h-4 w-40 rounded bg-muted" />
        <div className="mt-2 h-4 w-56 rounded bg-muted" />
      </div>
      <div className="hidden md:block">
        <Button type="button" size="lg" disabled className="w-full">
          {selectVariantLabel}
        </Button>
      </div>
      <div
        className="fixed inset-x-0 bottom-0 z-40 h-(--bottom-bar-height) border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-hidden="true"
      >
        <div className="container-content flex h-full items-center gap-3 py-2">
          <p className="shrink-0 text-xl font-bold tabular-nums text-foreground">{price}</p>
          <Button
            type="button"
            size="lg"
            disabled
            className="min-w-0 flex-1 whitespace-normal px-3 leading-tight"
          >
            {selectVariantLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

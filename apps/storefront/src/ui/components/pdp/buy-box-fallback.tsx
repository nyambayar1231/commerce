// Adapted from saleor-storefront: src/ui/components/pdp/variant-selection/variant-section-fallback.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { Button } from "@/components/ui/button";

interface BuyBoxFallbackProps {
  selectVariantLabel: string;
}

/**
 * The buy box island's Suspense fallback: the facts box's outline and the disabled "choose a
 * variant" button, so the streamed buy box does not read as a stall. The price waits in its own
 * island's fallback (M17.6a). A server component: the button uses no hooks, so the fallback
 * needs no JavaScript of its own.
 */
export function BuyBoxFallback({ selectVariantLabel }: BuyBoxFallbackProps) {
  return (
    <div className="order-4 mt-2 flex flex-col gap-6" aria-busy="true">
      <div className="animate-pulse rounded-card border border-border p-4" aria-hidden="true">
        <div className="h-4 w-40 rounded bg-muted" />
        <div className="mt-2 h-4 w-56 rounded bg-muted" />
      </div>
      <Button type="button" size="lg" disabled className="w-full">
        {selectVariantLabel}
      </Button>
    </div>
  );
}

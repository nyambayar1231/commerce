// Adapted from saleor-storefront: src/ui/components/pdp/product-route-skeleton.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { cn } from "@/lib/utils";
import { PDP_LAYOUT } from "./gallery-layout";
import { ProductGalleryShell } from "./product-gallery-shell";

interface ProductRouteSkeletonProps {
  /** The accessible name of the loading state (from messages; never hard-coded). */
  label: string;
  /**
   * Where the skeleton renders:
   * - `"route"`: route `loading.tsx` during client navigations — it replaces the whole page,
   *   so it wraps itself in the main container.
   * - `"page"`: the page-level Suspense fallback, inside the shell's main container.
   */
  surface?: "route" | "page";
}

function BreadcrumbSkeleton() {
  return (
    <div className="mb-6 hidden sm:block" aria-hidden="true">
      <div className="flex items-center gap-2">
        <div className="h-4 w-12 animate-pulse rounded bg-muted" />
        <div className="h-4 w-4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-20 animate-pulse rounded bg-muted" />
        <div className="h-4 w-4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

/**
 * The gallery column's placeholder: a short band on phones (the no-photo normal case, the
 * price stays on the first screen), the square stage with its chrome from `md`.
 */
function GallerySkeleton() {
  return (
    <ProductGalleryShell imageCount={4}>
      <div className="h-40 w-full animate-pulse rounded-card bg-muted md:aspect-square md:h-auto" />
    </ProductGalleryShell>
  );
}

/**
 * The buy box's placeholder: the facts box's outline, a row of variant pills, the button bar —
 * the same order as the live buy box, so nothing jumps when it streams in.
 */
function BuyBoxSkeleton() {
  return (
    <div className="order-4 mt-2 animate-pulse space-y-6" aria-hidden="true">
      <div className="h-24 rounded-card border border-border bg-muted/40" />
      <div className="flex gap-2">
        <div className="h-11 w-24 rounded-button bg-muted" />
        <div className="h-11 w-24 rounded-button bg-muted" />
        <div className="h-11 w-24 rounded-button bg-muted" />
      </div>
      <div className="h-12 w-full rounded-button bg-muted" />
    </div>
  );
}

/** The description block's placeholder, under the gallery column. */
function DescriptionSkeleton() {
  return (
    <div className={cn(PDP_LAYOUT.attributesGalleryBlock, "space-y-3")} aria-hidden="true">
      <div className="h-6 w-24 rounded bg-muted" />
      <div className="h-4 w-full max-w-2xl rounded bg-muted" />
      <div className="h-4 w-full max-w-xl rounded bg-muted" />
      <div className="h-4 w-full max-w-2xl rounded bg-muted" />
    </div>
  );
}

/**
 * The PDP's skeleton for the route `loading.tsx` and the page-level Suspense fallback. Sized
 * like the live page, in its order: breadcrumb bar, the short gallery band, the price bar, the
 * name and category bars, the facts box, the variant pills and the button, the description.
 */
export function ProductRouteSkeleton({ label, surface = "page" }: ProductRouteSkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={surface === "route" ? PDP_LAYOUT.main : undefined}
    >
      <BreadcrumbSkeleton />
      <div className={PDP_LAYOUT.grid}>
        <div className={PDP_LAYOUT.galleryColumn}>
          <GallerySkeleton />
        </div>

        <div className={PDP_LAYOUT.infoColumn}>
          <div className="order-1 h-9 w-40 animate-pulse rounded bg-muted" />
          <div className="order-2 h-6 w-3/4 max-w-md animate-pulse rounded bg-muted" />
          <div className="order-3 h-4 w-24 animate-pulse rounded bg-muted" />
          <BuyBoxSkeleton />
        </div>

        <DescriptionSkeleton />
      </div>
    </div>
  );
}

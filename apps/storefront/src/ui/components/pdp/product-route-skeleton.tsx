import { cn } from "@/lib/utils";
import { PDP_LAYOUT } from "./gallery-layout";
import { ProductGalleryShell } from "./product-gallery-shell";

interface ProductRouteSkeletonProps {
  label: string;
  surface?: "route" | "page";
}

export function ProductRouteSkeleton({ label, surface = "page" }: ProductRouteSkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={cn(surface === "route" && PDP_LAYOUT.main)}
    >
      <div aria-hidden="true" className="mb-6 hidden sm:block">
        <div className="flex items-center gap-2">
          <span className="h-4 w-12 animate-pulse rounded bg-muted" />
          <span className="h-4 w-4 animate-pulse rounded bg-muted" />
          <span className="h-4 w-20 animate-pulse rounded bg-muted" />
          <span className="h-4 w-4 animate-pulse rounded bg-muted" />
          <span className="h-4 w-32 animate-pulse rounded bg-muted" />
        </div>
      </div>

      <div className={PDP_LAYOUT.grid}>
        <div className={PDP_LAYOUT.galleryColumn}>
          <ProductGalleryShell imageCount={4}>
            <div className="h-40 w-full animate-pulse rounded-card bg-muted md:aspect-square md:h-auto" />
          </ProductGalleryShell>
        </div>

        <div className={PDP_LAYOUT.infoColumn}>
          <div className="order-1 h-9 w-40 animate-pulse rounded bg-muted" />
          <div className="order-2 h-6 w-3/4 max-w-md animate-pulse rounded bg-muted" />
          <div className="order-3 h-4 w-24 animate-pulse rounded bg-muted" />
          <div aria-hidden="true" className="order-4 mt-2 flex animate-pulse flex-col gap-6">
            <div className="h-24 rounded-card border border-border bg-muted/40" />
            <div className="flex gap-2">
              <div className="h-11 w-24 rounded-button bg-muted" />
              <div className="h-11 w-24 rounded-button bg-muted" />
              <div className="h-11 w-24 rounded-button bg-muted" />
            </div>
            <div className="h-12 w-full rounded-button bg-muted" />
          </div>
        </div>

        <div
          aria-hidden="true"
          className={cn(PDP_LAYOUT.attributesGalleryBlock, "flex flex-col gap-3")}
        >
          <div className="h-6 w-24 animate-pulse rounded bg-muted" />
          <div className="h-4 w-full max-w-[42rem] animate-pulse rounded bg-muted" />
          <div className="h-4 w-full max-w-[36rem] animate-pulse rounded bg-muted" />
          <div className="h-4 w-full max-w-[42rem] animate-pulse rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}

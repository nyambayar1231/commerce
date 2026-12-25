import { cn } from "@/lib/utils";
import { GRID_COLUMNS_CLASS } from "./grid-columns";

interface ProductsGridSkeletonProps {
  className?: string;
  /** One page of a listing by default. */
  itemCount?: number;
}

export function ProductsGridSkeleton({ className, itemCount = 24 }: ProductsGridSkeletonProps) {
  return (
    <div className={cn("container-wide py-8", className)}>
      <div data-testid="ProductListSkeleton" className={GRID_COLUMNS_CLASS}>
        {Array.from({ length: itemCount }, (_, position) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: identical grey cells that never move.
          <div key={position} className="animate-pulse">
            <div className="aspect-square rounded-card bg-muted" />
            <div className="mt-2 h-7 w-24 rounded bg-muted" />
            <div className="mt-1.5 h-4 rounded bg-muted" />
            <div className="mt-1.5 h-4 w-2/3 rounded bg-muted" />
            <div className="mt-3 h-11 rounded-button bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}

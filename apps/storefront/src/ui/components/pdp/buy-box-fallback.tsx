import { Button } from "@/components/ui/button";

interface BuyBoxFallbackProps {
  selectVariantLabel: string;
  price: string;
}

export function BuyBoxFallback({ selectVariantLabel, price }: BuyBoxFallbackProps) {
  return (
    <div aria-busy="true" className="order-4 mt-2 flex flex-col gap-6">
      <div aria-hidden="true" className="animate-pulse rounded-card border border-border p-4">
        <div className="h-4 w-40 rounded bg-muted" />
        <div className="mt-2 h-4 w-56 rounded bg-muted" />
      </div>

      <Button size="lg" disabled className="hidden w-full md:inline-flex">
        {selectVariantLabel}
      </Button>

      <div
        aria-hidden="true"
        className="fixed inset-x-0 bottom-0 z-40 flex h-[var(--bottom-bar-height)] items-center border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="container-content flex h-full items-center gap-3 py-2">
          <p className="shrink-0 text-xl font-bold tabular-nums text-foreground">{price}</p>
          <Button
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

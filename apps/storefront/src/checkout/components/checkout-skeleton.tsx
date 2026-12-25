import { CheckoutFrame } from "./checkout-frame";

/** Placeholder shaped like the checkout shell, hidden from assistive technology. */
export function CheckoutSkeleton() {
  return (
    <CheckoutFrame
      summary={
        <div aria-hidden="true" className="animate-pulse space-y-4 p-6">
          <div className="h-6 w-40 rounded bg-muted" />
          {[1, 2].map((row) => (
            <div key={row} className="flex gap-4">
              <div className="size-16 shrink-0 rounded-card bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 rounded bg-muted" />
                <div className="h-3 w-1/3 rounded bg-muted" />
              </div>
            </div>
          ))}
          <div className="h-24 w-full rounded bg-muted" />
        </div>
      }
    >
      <div aria-hidden="true" className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-muted" />
        {[1, 2, 3].map((row) => (
          <div key={row} className="h-12 w-full rounded bg-muted" />
        ))}
      </div>
    </CheckoutFrame>
  );
}

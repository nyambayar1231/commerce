import { cn } from "@/lib/utils";

export function AccountSkeleton() {
  return (
    <div aria-hidden="true" className="container-content animate-skeleton-delayed py-8 opacity-0">
      <div className="flex flex-col gap-8 md:flex-row">
        <div className="hidden md:flex md:w-52 md:shrink-0 md:flex-col">
          <div className="mb-8 h-4 w-24 animate-pulse rounded bg-muted" />
          <div className="size-11 animate-pulse rounded-full bg-muted" />
          <div className="mb-1 h-5 w-28 animate-pulse rounded bg-muted" />
          <div className="mb-8 h-4 w-36 animate-pulse rounded bg-muted" />
          <div className="flex flex-col gap-1">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className={cn(
                  "h-11 w-full animate-pulse rounded-button",
                  item === 0 ? "bg-muted" : "bg-muted/50",
                )}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1 rounded-card bg-secondary p-1 md:hidden">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-[72px] animate-pulse rounded-button bg-muted" />
          ))}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-8">
          <div>
            <div className="h-6 w-56 animate-pulse rounded bg-muted md:h-8" />
            <div className="mt-2 h-4 w-72 animate-pulse rounded bg-muted" />
          </div>
          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-[74px] animate-pulse rounded-card border border-border bg-muted/30"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AccountSectionSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-skeleton-delayed flex-col gap-6 opacity-0">
      <div>
        <div className="h-6 w-56 animate-pulse rounded bg-muted md:h-8" />
        <div className="mt-2 h-4 w-72 animate-pulse rounded bg-muted" />
      </div>
      <div className="flex flex-col gap-2">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-[74px] animate-pulse rounded-card border border-border bg-muted/30"
          />
        ))}
      </div>
    </div>
  );
}

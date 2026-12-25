import type { ReactNode } from "react";

/** The two-column checkout shell: main card and summary aside. */
export function CheckoutFrame({ children, summary }: { children: ReactNode; summary: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-8 md:flex-row">
        <div className="min-w-0 flex-1">
          <div className="rounded-lg border border-border bg-card p-6 md:p-8">{children}</div>
        </div>
        <aside className="md:w-[30%] md:shrink-0">
          <div className="overflow-hidden rounded-lg border border-border bg-card md:sticky md:top-8">
            {summary}
          </div>
        </aside>
      </div>
    </div>
  );
}

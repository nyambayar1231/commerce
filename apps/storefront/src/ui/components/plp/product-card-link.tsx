"use client";

import Link, { useLinkStatus } from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A card's link to its product. It takes no `prefetch`: the default fetches the product page's
 * shared shell once, while `true` would render every product of a grid on the server.
 */
export function ProductCardLink({
  children,
  ...link
}: Omit<ComponentProps<typeof Link>, "prefetch"> & { children: ReactNode }) {
  return (
    <Link {...link}>
      <DimWhilePending>{children}</DimWhilePending>
    </Link>
  );
}

/**
 * Answers a tap at once on a slow network, before the next page's loading state can show. Opacity
 * also reaches children placed absolutely against the link, when this span itself has no height.
 */
function DimWhilePending({ children }: { children: ReactNode }) {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-busy={pending}
      className={cn(
        "block transition-opacity duration-fast",
        pending && "pointer-events-none opacity-60",
      )}
    >
      {children}
    </span>
  );
}

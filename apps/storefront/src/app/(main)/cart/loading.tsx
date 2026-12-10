// The cart route's loading state: the same skeleton as the content island's fallback in `page.tsx`.

import { CartPageSkeleton } from "@/ui/components/cart/cart-page-skeleton";

export default function Loading() {
  return (
    // The same minimum height as `page.tsx`, so the footer keeps its place from loading to content.
    <section className="container-content py-8 min-h-[calc(100svh-var(--header-height))]">
      <CartPageSkeleton />
    </section>
  );
}

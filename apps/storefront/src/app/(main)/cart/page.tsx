import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { removeLine, updateLine } from "@/lib/cart/actions";
import { getCart } from "@/lib/cart/cart";
import { CartPageContent } from "@/ui/components/cart/cart-page-content";
import { CartPageSkeleton } from "@/ui/components/cart/cart-page-skeleton";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("cart");
  return {
    title: t("title"),
    description: t("description"),
    // Every shopper has their own cart: nothing here for a search engine.
    robots: { index: false, follow: false },
  };
}

export default function CartPage() {
  return (
    // The minimum height is `loading.tsx`'s too: the footer stays put while the cart arrives.
    <section className="container-content min-h-[calc(100svh-var(--header-height))] py-8">
      <Suspense fallback={<CartPageSkeleton />}>
        <ShopperCart />
      </Suspense>
    </section>
  );
}

/** Reads the checkout cookie, so it renders per request. */
async function ShopperCart() {
  return <CartPageContent cart={await getCart()} updateLine={updateLine} removeLine={removeLine} />;
}

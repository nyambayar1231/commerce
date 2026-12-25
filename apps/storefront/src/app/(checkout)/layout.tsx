import type { ReactNode } from "react";
import { Suspense } from "react";
import { ShopNameSkeleton, ShopNameSlot } from "@/app/chrome-slots";
import { CheckoutSteps } from "@/checkout/components/checkout-steps";
import { CheckoutHeaderFrame } from "@/ui/components/checkout-header-frame";

/** Minimal checkout chrome shared by checkout and order pages. */
export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <CheckoutHeaderFrame
        shopName={
          <Suspense fallback={<ShopNameSkeleton />}>
            <ShopNameSlot />
          </Suspense>
        }
        steps={
          <Suspense fallback={null}>
            <CheckoutSteps variant="desktop" />
          </Suspense>
        }
        mobileSteps={
          <Suspense fallback={null}>
            <CheckoutSteps variant="mobile" />
          </Suspense>
        }
      />
      <main className="min-h-dvh bg-secondary">{children}</main>
    </>
  );
}

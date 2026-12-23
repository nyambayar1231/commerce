// Adapted from saleor-storefront: src/checkout/views/saleor-checkout/checkout-header.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { Lock } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

/**
 * Checkout header frame: shop name, the steps (a slot: they read the URL) and "secure checkout".
 * `steps` is the desktop row between the name and the badge, `mobileSteps` the progress bar under
 * them (ARCHITECTURE §10.3).
 */
export function CheckoutHeaderFrame({
  shopName,
  steps,
  mobileSteps,
}: {
  shopName: ReactNode;
  steps?: ReactNode;
  mobileSteps?: ReactNode;
}) {
  const t = useTranslations();

  return (
    <header className="bg-background md:border-b md:border-border">
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 md:pb-4 md:pt-4 lg:px-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center font-display text-lg font-black text-primary">
            {shopName}
          </Link>

          {steps}

          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Lock className="size-4" />
            <span className="text-sm">{t("checkout.secureCheckout")}</span>
          </div>
        </div>
        {mobileSteps}
      </div>
    </header>
  );
}

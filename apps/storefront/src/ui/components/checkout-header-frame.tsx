import { Lock } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

/** The minimal header for checkout: the name, the step indicator and a privacy note. */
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
    <header className="bg-background pt-4 md:border-b md:border-border md:pb-4">
      <div className="container-content">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex min-w-0 items-center font-display text-lg font-black text-primary"
          >
            {shopName}
          </Link>
          {steps}
          <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground">
            <Lock className="size-4" aria-hidden="true" />
            {t("checkout.secureCheckout")}
          </span>
        </div>
        {mobileSteps}
      </div>
    </header>
  );
}

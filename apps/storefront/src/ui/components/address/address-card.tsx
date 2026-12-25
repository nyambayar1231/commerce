import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { AddressView } from "@/lib/account/types";
import { cn } from "@/lib/utils";

/** A saved or order address as a compact card, with optional actions and footer. */
export function AddressCard({
  address,
  actions,
  footer,
  className,
}: {
  address: AddressView;
  actions?: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  const t = useTranslations("address");
  const area = [address.countryArea, address.city, address.cityArea]
    .filter((part) => part !== "")
    .join(", ");

  return (
    <div className={cn("flex h-full flex-col rounded-lg border p-4", className)}>
      <div className="flex flex-1 items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-semibold text-foreground">
              {`${address.firstName} ${address.lastName}`}
            </span>
            {address.isDefaultShipping ? (
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {t("defaultShipping")}
              </span>
            ) : null}
            {address.isDefaultBilling ? (
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {t("defaultBilling")}
              </span>
            ) : null}
          </div>

          {address.companyName ? (
            <p className="text-sm text-muted-foreground">{address.companyName}</p>
          ) : null}
          {area !== "" ? <p className="text-sm text-muted-foreground">{area}</p> : null}
          {address.streetAddress1 ? (
            <p className="text-sm text-muted-foreground">{address.streetAddress1}</p>
          ) : null}
          {address.streetAddress2 ? (
            <p className="text-sm text-muted-foreground">{address.streetAddress2}</p>
          ) : null}
          {address.postalCode ? (
            <p className="text-sm text-muted-foreground">{address.postalCode}</p>
          ) : null}
          {address.countryName ? (
            <p className="text-sm text-muted-foreground">{address.countryName}</p>
          ) : null}
          {address.phone ? (
            <p className="mt-2 text-sm text-muted-foreground">
              {t("phoneLabel", { phone: address.phone })}
            </p>
          ) : null}
        </div>

        {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
      </div>

      {footer ? (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

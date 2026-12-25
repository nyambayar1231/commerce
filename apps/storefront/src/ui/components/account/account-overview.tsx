import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { AccountOverviewView, AddressView } from "@/lib/account/types";
import { AddressCard } from "@/ui/components/address/address-card";
import { OrderRow } from "./order-row";

function AddressSection({
  title,
  address,
  manageLabel,
  emptyLabel,
}: {
  title: string;
  address: AddressView | null;
  manageLabel: string;
  emptyLabel: string;
}) {
  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Link
          href="/account/addresses"
          prefetch={false}
          className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {manageLabel}
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="mt-4">
        {address ? (
          <AddressCard address={address} className="h-auto" />
        ) : (
          <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            {emptyLabel}
          </p>
        )}
      </div>
    </section>
  );
}

export function AccountOverview({
  name,
  overview,
}: {
  name: string;
  overview: AccountOverviewView;
}) {
  const t = useTranslations("account.overview");

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-h1 text-balance">{t("welcome", { name })}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <AddressSection
          title={t("defaultShipping")}
          address={overview.defaultShipping}
          manageLabel={t("manage")}
          emptyLabel={t("noAddress")}
        />
        <AddressSection
          title={t("defaultBilling")}
          address={overview.defaultBilling}
          manageLabel={t("manage")}
          emptyLabel={t("noAddress")}
        />
      </div>

      <section>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">{t("recentOrders")}</h2>
          {overview.recentOrders.length > 0 ? (
            <Link
              href="/account/orders"
              prefetch={false}
              className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              {t("viewAll")}
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
        <div className="mt-4">
          {overview.recentOrders.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              {t("noOrders")}
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {overview.recentOrders.map((order) => (
                <OrderRow key={order.id} order={order} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

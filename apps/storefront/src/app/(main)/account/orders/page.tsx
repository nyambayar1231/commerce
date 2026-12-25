import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { getOrdersPage } from "@/lib/account/loaders";
import { AccountSectionSkeleton } from "@/ui/components/account/account-skeleton";
import { AccountLoadFailed } from "@/ui/components/account/account-unavailable";
import { OrderRow } from "@/ui/components/account/order-row";
import { Pagination } from "@/ui/components/pagination";

type SearchParams = Promise<{ after?: string | string[]; before?: string | string[] }>;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("orders");
  return { title: t("title") };
}

function firstValue(value: string | string[] | undefined): string | undefined {
  const single = Array.isArray(value) ? value[0] : value;
  return single === "" ? undefined : single;
}

async function OrdersContent({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [result, t] = await Promise.all([
    getOrdersPage({
      after: firstValue(params.after),
      before: firstValue(params.before),
    }),
    getTranslations("orders"),
  ]);
  if (!result.ok) return <AccountLoadFailed title={t("title")} />;

  const { orders, previousCursor, nextCursor } = result.data;
  const previousHref =
    previousCursor === null ? null : `/account/orders?before=${encodeURIComponent(previousCursor)}`;
  const nextHref =
    nextCursor === null ? null : `/account/orders?after=${encodeURIComponent(nextCursor)}`;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h1">{t("title")}</h1>
      {orders.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
          <p className="text-muted-foreground">{t("empty")}</p>
          <Button asChild className="mt-4">
            <Link href="/products">{t("browse")}</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </div>
          <Pagination previousHref={previousHref} nextHref={nextHref} />
        </>
      )}
    </div>
  );
}

export default function AccountOrdersPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<AccountSectionSkeleton />}>
      <OrdersContent searchParams={searchParams} />
    </Suspense>
  );
}

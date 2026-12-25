import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { getAccountOrder } from "@/lib/account/loaders";
import { AccountSectionSkeleton } from "@/ui/components/account/account-skeleton";
import { AccountLoadFailed } from "@/ui/components/account/account-unavailable";
import { OrderDetail } from "@/ui/components/account/order-detail";

async function OrderContent({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, t] = await Promise.all([params, getTranslations("orders")]);
  const result = await getAccountOrder(id);

  if (!result.ok) {
    if (result.error.kind === "graphql") notFound();
    return <AccountLoadFailed title={t("title")} />;
  }
  if (result.data === null) notFound();

  return <OrderDetail order={result.data} />;
}

export default function AccountOrderPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<AccountSectionSkeleton />}>
      <OrderContent params={params} />
    </Suspense>
  );
}

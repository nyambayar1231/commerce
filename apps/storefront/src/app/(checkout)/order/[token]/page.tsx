import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { CheckoutMessage } from "@/checkout/components/checkout-message";
import { CheckoutSkeleton } from "@/checkout/components/checkout-skeleton";
import { OrderConfirmation } from "@/checkout/components/order-confirmation";
import { getOrderByToken } from "@/checkout/loaders";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("order");
  return {
    title: t("title"),
    robots: { index: false, follow: false },
  };
}

async function OrderContent({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const confirmation = await getOrderByToken(token);
  if (confirmation === null) notFound();
  if (confirmation === "unavailable") return <CheckoutMessage kind="unavailable" />;
  return <OrderConfirmation confirmation={confirmation} />;
}

export default function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <OrderContent params={params} />
    </Suspense>
  );
}

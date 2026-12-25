import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { chooseDelivery, placeOrder, saveShippingAddress, setEmail } from "@/checkout/actions";
import { CheckoutFrame } from "@/checkout/components/checkout-frame";
import { CheckoutMessage } from "@/checkout/components/checkout-message";
import { CheckoutSkeleton } from "@/checkout/components/checkout-skeleton";
import { ContactStep } from "@/checkout/components/contact-step";
import { OrderSummary } from "@/checkout/components/order-summary";
import { PaymentStep } from "@/checkout/components/payment-step";
import { ShippingStep } from "@/checkout/components/shipping-step";
import { effectiveStep } from "@/checkout/flow";
import { getCheckoutPage } from "@/checkout/loaders";
import { enabledProviders } from "@/checkout/payment/providers";
import type { CheckoutErrorKey } from "@/checkout/types";
import { logout } from "@/lib/auth/actions";
import { getEnv } from "@/lib/env";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("checkout");
  return {
    title: t("title"),
    robots: { index: false, follow: false },
  };
}

type SearchParams = Promise<{ step?: string | string[]; payment?: string | string[] }>;

export default function CheckoutPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutContent searchParams={searchParams} />
    </Suspense>
  );
}

async function CheckoutContent({ searchParams }: { searchParams: SearchParams }) {
  const [query, loaded] = await Promise.all([searchParams, getCheckoutPage()]);
  if (loaded.status !== "ready") return <CheckoutMessage kind={loaded.status} />;

  const { checkout, session, savedAddresses, countries } = loaded;
  const requestedStep = Array.isArray(query.step) ? query.step[0] : query.step;
  const step = effectiveStep(requestedStep, checkout);
  // The header reads `?step=`, so the URL always names the allowed step.
  if (requestedStep !== step) redirect(`/checkout?step=${step}`);

  const payment = Array.isArray(query.payment) ? query.payment[0] : query.payment;
  const notice: CheckoutErrorKey | null =
    payment === "expired"
      ? "paymentExpired"
      : payment === "notCompleted"
        ? "paymentNotCompleted"
        : null;
  const defaultShipping = savedAddresses.find((address) => address.isDefaultShipping) ?? null;
  const providerIds = enabledProviders(getEnv().paymentProviders).map((provider) => provider.id);

  return (
    <CheckoutFrame summary={<OrderSummary checkout={checkout} />}>
      {step === "contact" ? (
        <ContactStep session={session} email={checkout.email} setEmail={setEmail} logout={logout} />
      ) : step === "shipping" ? (
        <ShippingStep
          countries={countries}
          savedAddresses={savedAddresses}
          address={checkout.shippingAddress}
          fallbackAddress={defaultShipping}
          methods={checkout.shippingMethods}
          selectedMethodId={checkout.shippingMethodId}
          saveShippingAddress={saveShippingAddress}
          chooseDelivery={chooseDelivery}
        />
      ) : (
        <PaymentStep
          attemptId={crypto.randomUUID()}
          providerIds={providerIds}
          notice={notice}
          countries={countries}
          placeOrder={placeOrder}
        />
      )}
    </CheckoutFrame>
  );
}

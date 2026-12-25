"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { type FormEvent, useActionState, useState } from "react";
import { enabledProviders } from "@/checkout/payment/providers";
import type { CheckoutErrorKey, PlaceOrderAction, PlaceOrderState } from "@/checkout/types";
import type { CountryOption } from "@/lib/account/types";
import { clientAddressErrors, readAddressForm } from "@/ui/components/address/address-errors";
import { AddressFields, type FieldErrors } from "@/ui/components/address/address-fields";
import { SubmitButton } from "@/ui/components/auth/auth-form-parts";
import { StepMessage } from "./step-message";

const idle: PlaceOrderState = { status: "idle" };

/** Payment step: pick the billing address, show the enabled provider, place the order. */
export function PaymentStep({
  attemptId,
  providerIds,
  countries,
  placeOrder,
  notice = null,
}: {
  attemptId: string;
  providerIds: string[];
  countries: CountryOption[];
  placeOrder: PlaceOrderAction;
  notice?: CheckoutErrorKey | null;
}) {
  const t = useTranslations("checkout.payment");
  const [state, formAction] = useActionState(placeOrder, idle);
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null);
  const provider = enabledProviders(providerIds)[0] ?? null;

  const errors: FieldErrors =
    clientErrors ?? (state.status === "error" ? (state.fieldErrors ?? {}) : {});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (sameAsShipping) return;
    const validationErrors = clientAddressErrors(
      readAddressForm(new FormData(event.currentTarget)),
    );
    if (validationErrors !== null) {
      event.preventDefault();
      setClientErrors(validationErrors);
      return;
    }
    setClientErrors(null);
  };

  return (
    <section aria-labelledby="checkout-payment-title" className="space-y-6">
      <h1 id="checkout-payment-title" className="text-2xl font-semibold">
        {t("title")}
      </h1>

      {provider === null ? (
        <p role="alert" className="text-sm text-destructive">
          {t("noProviders")}
        </p>
      ) : (
        <form action={formAction} noValidate onSubmit={handleSubmit} className="space-y-6">
          <input type="hidden" name="attemptId" value={state.nextAttemptId ?? attemptId} />
          <input type="hidden" name="providerId" value={provider.id} />

          <fieldset className="space-y-4">
            <legend className="mb-2 text-lg font-semibold">{t("billingTitle")}</legend>
            <label className="flex min-h-11 cursor-pointer items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                name="billingSameAsShipping"
                value="true"
                checked={sameAsShipping}
                onChange={(event) => setSameAsShipping(event.target.checked)}
                className="size-4 accent-primary"
              />
              <span>{t("sameAsShipping")}</span>
            </label>
            {sameAsShipping ? null : (
              <AddressFields countries={countries} submitted={state.values} errors={errors} />
            )}
          </fieldset>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold">{t("methodTitle")}</h2>
            <provider.Component />
          </div>

          <StepMessage message={state.status === "error" ? state.message : (notice ?? undefined)} />

          <SubmitButton label={t("placeOrder")} pendingLabel={t("placing")} />

          <p
            role="note"
            className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground"
          >
            <Lock className="size-4 shrink-0" aria-hidden="true" />
            {t("secure")}
          </p>
        </form>
      )}

      <p className="text-sm">
        <Link
          href="/checkout?step=shipping"
          className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {t("back")}
        </Link>
      </p>
    </section>
  );
}

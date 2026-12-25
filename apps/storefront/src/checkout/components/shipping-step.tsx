"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import type { CheckoutActionState, DeliveryAction, ShippingMethodView } from "@/checkout/types";
import type { AddressAction, AddressView, CountryOption } from "@/lib/account/types";
import { cn } from "@/lib/utils";
import { AddressCard } from "@/ui/components/address/address-card";
import { AddressForm } from "@/ui/components/address/address-form";
import { SubmitButton } from "@/ui/components/auth/auth-form-parts";
import { StepMessage } from "./step-message";

const idle: CheckoutActionState = { status: "idle" };

function initialMethodId(
  methods: ShippingMethodView[],
  selectedMethodId: string | null,
): string | null {
  const selected = methods.find((method) => method.id === selectedMethodId && method.active);
  return selected?.id ?? methods.find((method) => method.active)?.id ?? null;
}

function DeliveryForm({
  methods,
  selectedMethodId,
  chooseDelivery,
}: {
  methods: ShippingMethodView[];
  selectedMethodId: string | null;
  chooseDelivery: DeliveryAction;
}) {
  const t = useTranslations("checkout.shipping");
  const [state, formAction] = useActionState(chooseDelivery, idle);
  const [selected, setSelected] = useState<string | null>(() =>
    initialMethodId(methods, selectedMethodId),
  );

  return (
    <form action={formAction} className="space-y-4">
      <StepMessage message={state.status === "error" ? state.message : undefined} />

      <fieldset className="space-y-3">
        <legend className="sr-only">{t("methodTitle")}</legend>
        {methods.map((method) => {
          const chosen = method.id === selected;
          return (
            <label
              key={method.id}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border border-input p-4",
                chosen && "border-primary bg-primary/[0.08] ring-1 ring-primary",
                !method.active && "cursor-not-allowed opacity-50",
              )}
            >
              <input
                type="radio"
                name="deliveryMethodId"
                value={method.id}
                checked={chosen}
                disabled={!method.active}
                onChange={() => setSelected(method.id)}
                className="mt-1 size-4 accent-primary"
              />
              <span className="block min-w-0 flex-1">
                <span className="block text-sm font-medium text-foreground">{method.name}</span>
                {method.message !== "" ? (
                  <span className="block text-sm text-muted-foreground">{method.message}</span>
                ) : null}
                {!method.active ? (
                  <span className="block text-sm text-muted-foreground">
                    {t("unavailableMethod")}
                  </span>
                ) : null}
              </span>
              <span className="shrink-0 text-sm font-bold tabular-nums text-foreground">
                {method.price}
              </span>
            </label>
          );
        })}
      </fieldset>

      <SubmitButton label={t("continue")} pendingLabel={t("continuing")} />
    </form>
  );
}

/** Shipping step: saved addresses, the address form and, once saved, delivery methods. */
export function ShippingStep({
  countries,
  savedAddresses,
  address,
  fallbackAddress,
  methods,
  selectedMethodId,
  saveShippingAddress,
  chooseDelivery,
}: {
  countries: CountryOption[];
  savedAddresses: AddressView[];
  address: AddressView | null;
  fallbackAddress: AddressView | null;
  methods: ShippingMethodView[];
  selectedMethodId: string | null;
  saveShippingAddress: AddressAction;
  chooseDelivery: DeliveryAction;
}) {
  const t = useTranslations("checkout.shipping");
  const [picked, setPicked] = useState<AddressView | null>(null);
  const formKey = picked?.id ?? address?.id ?? fallbackAddress?.id ?? "new";
  const formAddress = picked ?? address ?? fallbackAddress ?? undefined;
  const methodKey = methods.map((method) => method.id).join("|");

  return (
    <section aria-labelledby="checkout-shipping-title" className="space-y-8">
      <div className="space-y-4">
        <h1 id="checkout-shipping-title" className="text-2xl font-semibold">
          {t("title")}
        </h1>

        {savedAddresses.length > 0 ? (
          <fieldset className="space-y-3">
            <legend className="text-sm font-medium">{t("savedTitle")}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {savedAddresses.map((saved) => {
                const selected = picked?.id === saved.id;
                return (
                  <button
                    key={saved.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setPicked(saved)}
                    className={cn(
                      "block w-full rounded-lg text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                      selected && "ring-2 ring-primary",
                    )}
                  >
                    <AddressCard address={saved} />
                  </button>
                );
              })}
            </div>
          </fieldset>
        ) : null}

        <AddressForm
          key={formKey}
          action={saveShippingAddress}
          countries={countries}
          address={formAddress}
          onDone={() => {}}
          submitLabel={t("save")}
          pendingLabel={t("saving")}
          submitVariant={address !== null ? "outline" : "default"}
        />
      </div>

      <div className="space-y-4">
        {address !== null ? (
          <>
            <h2 className="text-lg font-semibold">{t("methodTitle")}</h2>
            {methods.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("noMethods")}</p>
            ) : (
              <DeliveryForm
                key={methodKey}
                methods={methods}
                selectedMethodId={selectedMethodId}
                chooseDelivery={chooseDelivery}
              />
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">{t("methodHint")}</p>
        )}
      </div>

      <p className="text-sm">
        <Link
          href="/checkout?step=contact"
          className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {t("back")}
        </Link>
      </p>
    </section>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { type FormEvent, useActionState, useEffect, useState } from "react";
import type {
  AddressAction,
  AddressActionState,
  AddressView,
  CountryOption,
} from "@/lib/account/types";
import { SubmitButton } from "@/ui/components/auth/auth-form-parts";
import { clientAddressErrors, readAddressForm } from "./address-errors";
import { AddressFields, type FieldErrors } from "./address-fields";
import { FormMessage } from "./form-field";

const idle: AddressActionState = { status: "idle" };

/**
 * Add or edit an address. The browser runs the same address rules for instant errors; the
 * Server Action checks again and the API stays authoritative.
 */
export function AddressForm({
  action,
  countries,
  address,
  onDone,
  onCancel,
  submitLabel,
  pendingLabel,
  submitVariant = "default",
}: {
  action: AddressAction;
  countries: CountryOption[];
  address?: AddressView;
  onDone: () => void;
  onCancel?: () => void;
  submitLabel?: string;
  pendingLabel?: string;
  submitVariant?: "default" | "outline";
}) {
  const t = useTranslations("address.book");
  const [state, formAction] = useActionState(action, idle);
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null);

  useEffect(() => {
    if (state.status === "success") onDone();
  }, [state, onDone]);

  const fieldErrors: FieldErrors =
    clientErrors ?? (state.status === "error" ? (state.fieldErrors ?? {}) : {});
  const message = clientErrors === null && state.status === "error" ? state.message : undefined;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    const errors = clientAddressErrors(readAddressForm(new FormData(event.currentTarget)));
    if (errors !== null) {
      event.preventDefault();
      setClientErrors(errors);
      return;
    }
    setClientErrors(null);
  };

  return (
    <form action={formAction} noValidate onSubmit={handleSubmit} className="space-y-4">
      <FormMessage message={message} />

      {address ? <input type="hidden" name="id" value={address.id} /> : null}

      <AddressFields
        countries={countries}
        address={address}
        submitted={state.values}
        errors={fieldErrors}
      />

      <div className="flex gap-3 pt-2">
        <div className="flex-1">
          <SubmitButton
            label={submitLabel ?? t("save")}
            pendingLabel={pendingLabel ?? t("saving")}
            variant={submitVariant}
          />
        </div>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="h-12 shrink-0 rounded-button border border-input px-6 text-base font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {t("cancel")}
          </button>
        ) : null}
      </div>
    </form>
  );
}

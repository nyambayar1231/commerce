"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import type { SimpleAction, SimpleActionState } from "@/lib/account/types";

const idle: SimpleActionState = { status: "idle" };

export function SetDefaultButton({
  addressId,
  type,
  action,
}: {
  addressId: string;
  type: "SHIPPING" | "BILLING";
  action: SimpleAction;
}) {
  const t = useTranslations("address.book");
  const tErrors = useTranslations("errors");
  const [state, formAction, pending] = useActionState(action, idle);
  const label = type === "SHIPPING" ? t("makeDefaultShipping") : t("makeDefaultBilling");

  return (
    <form action={formAction} className="inline-flex items-center">
      <input type="hidden" name="id" value={addressId} />
      <input type="hidden" name="type" value={type} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 transition-colors hover:underline disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? t("settingDefault") : label}
      </button>
      <span aria-live="polite" className="ml-2 text-sm text-destructive">
        {state.status === "error" && state.message ? tErrors(state.message) : null}
      </span>
    </form>
  );
}

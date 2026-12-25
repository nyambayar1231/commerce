"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useActionState } from "react";
import type { CheckoutSession, ContactAction, ContactActionState } from "@/checkout/types";
import { Field, linkClassName, SubmitButton } from "@/ui/components/auth/auth-form-parts";
import { StepMessage } from "./step-message";

const idle: ContactActionState = { status: "idle" };

/** Contact step: the guest's email, or a signed-in customer's email from the session. */
export function ContactStep({
  session,
  email,
  setEmail,
  logout,
}: {
  session: CheckoutSession;
  email: string | null;
  setEmail: ContactAction;
  logout: () => Promise<void>;
}) {
  const t = useTranslations("checkout.contact");
  const tAuth = useTranslations("auth");
  const [state, formAction] = useActionState(setEmail, idle);
  const signedIn = session.status === "authenticated";

  return (
    <section aria-labelledby="checkout-contact-title" className="space-y-4">
      <h1 id="checkout-contact-title" className="text-2xl font-semibold">
        {t("title")}
      </h1>

      {signedIn ? (
        <p className="text-sm">
          {t("signedInAs", { email: session.email })}{" "}
          <button type="button" onClick={() => void logout()} className={linkClassName}>
            {t("notYou")}
          </button>
        </p>
      ) : null}

      <form action={formAction} noValidate className="space-y-4">
        <StepMessage message={state.status === "error" ? state.message : undefined} />
        {signedIn ? null : (
          <Field
            name="email"
            type="email"
            icon="mail"
            placeholder={tAuth("placeholders.email")}
            label={t("email")}
            hint={t("emailHint")}
            autoComplete="email"
            defaultValue={state.values?.email ?? email ?? ""}
            error={state.fieldErrors?.email}
          />
        )}
        <SubmitButton label={t("continue")} pendingLabel={t("continuing")} />
      </form>

      {signedIn ? null : (
        <p className="text-center text-sm text-muted-foreground">
          {t("haveAccount")}{" "}
          <Link href="/login?next=/checkout" className={linkClassName}>
            {t("signIn")}
          </Link>
        </p>
      )}
    </section>
  );
}

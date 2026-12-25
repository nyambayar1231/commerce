"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useActionState, useEffect } from "react";
import type { AuthAction, AuthActionState } from "@/lib/auth/types";
import {
  AuthCard,
  Field,
  FormError,
  fieldError,
  SubmitButton,
  standaloneLinkClassName,
  useResettableForm,
} from "./auth-form-parts";

const idle: AuthActionState = { status: "idle" };

function ResetPasswordAttempt({
  action,
  onSuccess,
  onReset,
}: {
  action: AuthAction;
  onSuccess: (succeeded: boolean) => void;
  onReset: () => void;
}) {
  const t = useTranslations("auth");
  const [state, formAction] = useActionState(action, idle);

  useEffect(() => {
    onSuccess(state.status === "success");
  }, [state.status, onSuccess]);

  if (state.status === "success") {
    return (
      <AuthCard title={t("reset.successTitle")}>
        <p role="status" className="text-center text-muted-foreground">
          {t("reset.successBody", { email: state.email ?? "" })}
        </p>
        <div className="mt-6 flex flex-col items-center gap-3 text-sm">
          <Link href="/login" className={standaloneLinkClassName}>
            {t("reset.backToSignIn")}
          </Link>
          <button type="button" onClick={onReset} className={standaloneLinkClassName}>
            {t("reset.tryAnotherEmail")}
          </button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("reset.title")} intro={t("reset.description")}>
      <form action={formAction} className="flex flex-col gap-4">
        <FormError state={state} />
        <Field
          name="email"
          type="email"
          icon="mail"
          placeholder={t("placeholders.email")}
          label={t("email")}
          autoComplete="email"
          spellCheck={false}
          required
          defaultValue={state.email ?? ""}
          error={fieldError(state, "email")}
        />
        <SubmitButton label={t("reset.submit")} pendingLabel={t("reset.submitting")} />
      </form>
    </AuthCard>
  );
}

export function ResetPasswordForm({ action }: { action: AuthAction }) {
  const { key, reset, onSuccess } = useResettableForm();
  return <ResetPasswordAttempt key={key} action={action} onSuccess={onSuccess} onReset={reset} />;
}

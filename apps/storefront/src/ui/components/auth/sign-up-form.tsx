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
  linkClassName,
  SubmitButton,
  standaloneLinkClassName,
  useResettableForm,
} from "./auth-form-parts";

const idle: AuthActionState = { status: "idle" };

function SignUpAttempt({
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
      <AuthCard title={t("signup.successTitle")}>
        <p role="status" className="text-center text-muted-foreground">
          {t("signup.successBody", { email: state.email ?? "" })}
        </p>
        <div className="mt-6 flex flex-col items-center gap-3 text-sm">
          <Link href="/login" className={standaloneLinkClassName}>
            {t("signup.goToSignIn")}
          </Link>
          <button type="button" onClick={onReset} className={standaloneLinkClassName}>
            {t("signup.useAnotherEmail")}
          </button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={t("signup.title")}
      intro={
        <>
          {t("signup.hasAccount")}{" "}
          <Link href="/login" className={linkClassName}>
            {t("signup.signIn")}
          </Link>
        </>
      }
    >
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
        <Field
          name="password"
          type="password"
          icon="lock"
          placeholder={t("placeholders.password")}
          label={t("password")}
          hint={t("passwordHint")}
          autoComplete="new-password"
          required
          minLength={8}
          error={fieldError(state, "password")}
        />
        <SubmitButton label={t("signup.submit")} pendingLabel={t("signup.submitting")} />
      </form>
    </AuthCard>
  );
}

export function SignUpForm({ action }: { action: AuthAction }) {
  const { key, reset, onSuccess } = useResettableForm();
  return <SignUpAttempt key={key} action={action} onSuccess={onSuccess} onReset={reset} />;
}

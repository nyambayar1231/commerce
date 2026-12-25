"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import type {
  PasswordAction,
  PasswordActionState,
  ProfileAction,
  ProfileActionState,
} from "@/lib/account/types";
import { FormField, FormMessage, FormNotice } from "@/ui/components/address/form-field";
import { SubmitButton } from "@/ui/components/auth/auth-form-parts";

const idleProfile: ProfileActionState = { status: "idle" };
const idlePassword: PasswordActionState = { status: "idle" };

export function EditNameForm({
  action,
  firstName,
  lastName,
}: {
  action: ProfileAction;
  firstName: string;
  lastName: string;
}) {
  const t = useTranslations("account.settings");
  const tFields = useTranslations("address.fields");
  const [state, formAction] = useActionState(action, idleProfile);
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold">{t("nameTitle")}</h2>
      <FormMessage message={state.status === "error" ? state.message : undefined} />
      <FormNotice>{state.status === "success" ? t("nameSaved") : null}</FormNotice>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          name="firstName"
          label={tFields("firstName")}
          autoComplete="given-name"
          defaultValue={state.values?.firstName ?? firstName}
          error={fieldErrors?.firstName}
        />
        <FormField
          name="lastName"
          label={tFields("lastName")}
          autoComplete="family-name"
          defaultValue={state.values?.lastName ?? lastName}
          error={fieldErrors?.lastName}
        />
      </div>
      <div className="max-w-xs">
        <SubmitButton label={t("save")} pendingLabel={t("saving")} />
      </div>
    </form>
  );
}

export function ChangePasswordForm({ action }: { action: PasswordAction }) {
  const t = useTranslations("account.settings");
  const [state, formAction] = useActionState(action, idlePassword);
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold">{t("passwordTitle")}</h2>
      <FormMessage message={state.status === "error" ? state.message : undefined} />
      <FormNotice>{state.status === "success" ? t("passwordChanged") : null}</FormNotice>
      <FormField
        name="oldPassword"
        type="password"
        label={t("oldPassword")}
        autoComplete="current-password"
        error={fieldErrors?.oldPassword}
      />
      <FormField
        name="password"
        type="password"
        label={t("newPassword")}
        hint={t("passwordHint")}
        autoComplete="new-password"
        error={fieldErrors?.password}
      />
      <FormField
        name="confirm"
        type="password"
        label={t("confirmPassword")}
        autoComplete="new-password"
        error={fieldErrors?.confirm}
      />
      <div className="max-w-xs">
        <SubmitButton
          label={t("passwordSubmit")}
          pendingLabel={t("passwordSaving")}
          variant="outline"
        />
      </div>
    </form>
  );
}

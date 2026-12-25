"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { AuthAction, AuthActionState } from "@/lib/auth/types";
import { AuthCard, FormError, SubmitButton } from "./auth-form-parts";

const idle: AuthActionState = { status: "idle" };

export function ConfirmAccountForm({
  action,
  email,
  token,
}: {
  action: AuthAction;
  email: string;
  token: string;
}) {
  const t = useTranslations("auth");
  const [state, formAction] = useActionState(action, idle);

  if (state.status === "success") {
    return (
      <AuthCard title={t("confirm.successTitle")}>
        <p role="status" className="text-center text-muted-foreground">
          {t("confirm.successBody")}
        </p>
        <div className="mt-6">
          <Button asChild size="lg" className="w-full">
            <Link href="/login">{t("confirm.goToSignIn")}</Link>
          </Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("confirm.title")} intro={t("confirm.description", { email })}>
      <form action={formAction} className="flex flex-col gap-4">
        <FormError state={state} />
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="token" value={token} />
        <SubmitButton label={t("confirm.submit")} pendingLabel={t("confirm.submitting")} />
      </form>
    </AuthCard>
  );
}

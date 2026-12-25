import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { changePassword, updateName } from "@/lib/account/actions";
import { getCurrentUser } from "@/lib/auth/current-user";
import { AccountSectionSkeleton } from "@/ui/components/account/account-skeleton";
import { ChangePasswordForm, EditNameForm } from "@/ui/components/account/settings-forms";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("account.settings");
  return { title: t("title") };
}

async function SettingsContent() {
  const [current, t] = await Promise.all([getCurrentUser(), getTranslations("account.settings")]);
  if (current.status !== "authenticated") return null;
  const { user } = current;

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-h1">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
      </header>

      <div className="divide-y divide-border rounded-lg border border-border">
        <section className="p-4 sm:p-6">
          <p className="text-sm text-muted-foreground">{t("email")}</p>
          <p className="font-medium break-all">{user.email}</p>
        </section>
        <section className="p-4 sm:p-6">
          <EditNameForm action={updateName} firstName={user.firstName} lastName={user.lastName} />
        </section>
        <section className="p-4 sm:p-6">
          <ChangePasswordForm action={changePassword} />
        </section>
      </div>
    </div>
  );
}

export default function AccountSettingsPage() {
  return (
    <Suspense fallback={<AccountSectionSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}

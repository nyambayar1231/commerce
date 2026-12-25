import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { getAccountOverview } from "@/lib/account/loaders";
import { getCurrentUser } from "@/lib/auth/current-user";
import { AccountOverview } from "@/ui/components/account/account-overview";
import { AccountSectionSkeleton } from "@/ui/components/account/account-skeleton";
import { AccountLoadFailed } from "@/ui/components/account/account-unavailable";

async function AccountContent() {
  const current = await getCurrentUser();
  if (current.status !== "authenticated") return null;

  const [result, t] = await Promise.all([getAccountOverview(), getTranslations("account.nav")]);
  if (!result.ok) return <AccountLoadFailed title={t("overview")} />;

  const name =
    current.user.firstName.trim() || current.user.email.split("@")[0] || current.user.email;
  return <AccountOverview name={name} overview={result.data} />;
}

export default function AccountPage() {
  return (
    <Suspense fallback={<AccountSectionSkeleton />}>
      <AccountContent />
    </Suspense>
  );
}

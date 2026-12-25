import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { login, logout } from "@/lib/auth/actions";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getShop } from "@/lib/content/shop";
import { AccountLogin } from "@/ui/components/account/account-login";
import { AccountNav } from "@/ui/components/account/account-nav";
import { AccountSkeleton } from "@/ui/components/account/account-skeleton";
import { AccountUnavailable } from "@/ui/components/account/account-unavailable";

export const prefetch = "force-disabled";

export async function generateMetadata(): Promise<Metadata> {
  const [t, shop] = await Promise.all([getTranslations("account.metadata"), getShop()]);
  return {
    title: { default: t("title"), template: `%s | ${shop.name}` },
    robots: { index: false, follow: false },
  };
}

async function AccountGate({ children }: { children: ReactNode }) {
  const current = await getCurrentUser();

  if (current.status === "guest") return <AccountLogin action={login} />;
  if (current.status === "unavailable") return <AccountUnavailable />;

  return (
    <div className="container-content py-8">
      <div className="flex flex-col gap-8 md:flex-row">
        <aside className="md:flex md:min-h-[60vh] md:w-52 md:shrink-0 md:flex-col">
          <AccountNav user={current.user} logoutAction={logout} />
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <AccountGate>{children}</AccountGate>
    </Suspense>
  );
}

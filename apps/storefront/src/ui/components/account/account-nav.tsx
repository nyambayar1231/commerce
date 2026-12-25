"use client";

import type { LucideIcon } from "lucide-react";
import { ArrowLeft, LayoutGrid, MapPin, Receipt, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import type { CustomerSummary } from "@/lib/auth/types";
import { cn } from "@/lib/utils";

const NAV_ITEMS: {
  href: string;
  key: "overview" | "orders" | "addresses" | "settings";
  icon: LucideIcon;
  matches: (path: string) => boolean;
}[] = [
  {
    href: "/account",
    key: "overview",
    icon: LayoutGrid,
    matches: (path) => path === "/account",
  },
  {
    href: "/account/orders",
    key: "orders",
    icon: Receipt,
    matches: (path) => path.startsWith("/account/orders"),
  },
  {
    href: "/account/addresses",
    key: "addresses",
    icon: MapPin,
    matches: (path) => path.startsWith("/account/addresses"),
  },
  {
    href: "/account/settings",
    key: "settings",
    icon: Settings,
    matches: (path) => path.startsWith("/account/settings"),
  },
];

function initials(user: CustomerSummary): string {
  return user.firstName && user.lastName
    ? `${user.firstName.slice(0, 1)}${user.lastName.slice(0, 1)}`
    : user.email.slice(0, 2);
}

export function AccountNav({
  user,
  logoutAction,
}: {
  user: CustomerSummary;
  logoutAction: () => Promise<void>;
}) {
  const t = useTranslations("account.nav");
  const pathname = usePathname();
  const fullName = `${user.firstName} ${user.lastName}`.trim();

  return (
    <nav aria-label={t("ariaLabel")} className="flex w-full flex-1 flex-col">
      <Link
        href="/"
        className="mb-8 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        <span aria-hidden="true" className="text-base leading-none">
          ‹
        </span>
        {t("backToStore")}
      </Link>

      <div className="mb-8 hidden md:block">
        <div
          aria-hidden="true"
          className="mb-3 flex size-11 items-center justify-center rounded-full bg-secondary text-sm font-bold uppercase text-foreground"
        >
          {initials(user)}
        </div>
        {fullName ? <p className="leading-tight font-semibold">{fullName}</p> : null}
        <p className="mt-0.5 text-sm break-all text-muted-foreground">{user.email}</p>
      </div>

      <ul className="grid grid-cols-4 gap-1 rounded-card bg-secondary p-1 md:flex md:flex-col md:gap-0.5 md:rounded-none md:bg-transparent md:p-0">
        {NAV_ITEMS.map((item) => {
          const active = item.matches(pathname);
          const Icon = item.icon;
          return (
            <li key={item.href} className="min-w-0 md:block">
              <Link
                href={item.href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-button px-1 py-2 text-center text-xs leading-4 font-medium transition-colors",
                  "md:flex-row md:justify-start md:gap-3 md:px-3.5 md:py-2.5 md:text-sm md:leading-5",
                  active
                    ? "bg-primary/8 text-primary ring-1 ring-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon
                  className="size-5 shrink-0 md:size-[18px]"
                  strokeWidth={active ? 2 : 1.75}
                  aria-hidden="true"
                />
                <span className="min-h-8 text-balance break-words leading-tight md:min-h-0 md:leading-5 md:whitespace-nowrap">
                  {t(item.key)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <form action={logoutAction} className="mt-4 md:pt-10">
        <button
          type="submit"
          className="inline-flex min-h-11 items-center gap-3 px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-[18px]" aria-hidden="true" />
          {t("signOut")}
        </button>
      </form>
    </nav>
  );
}

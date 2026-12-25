"use client";

import { UserIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

const RETURN_TO_SELF = ["/", "/login", "/signup"];

/** The header's sign-in link, returning to the current page after login when it makes sense. */
export function UserMenuLoginLink() {
  const t = useTranslations("userMenu");
  const pathname = usePathname();
  const href = RETURN_TO_SELF.includes(pathname)
    ? "/login"
    : `/login?next=${encodeURIComponent(pathname)}`;

  return (
    <Link
      href={href}
      className="inline-flex h-10 items-center gap-2 rounded-md px-3 text-sm font-medium text-foreground transition-colors duration-fast hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <UserIcon className="size-5" aria-hidden="true" />
      {t("signIn")}
    </Link>
  );
}

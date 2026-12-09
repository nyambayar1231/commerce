"use client";

import { House, LayoutGrid, type LucideIcon, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Direction A's phone navigation: a fixed bar with four labelled tabs (docs/design/brand.md).
// The frame places four slots (the app layer fills them, so data streams in without shifting the
// bar); `BottomBarLink` is the small client link that marks the current tab from the pathname.
// The Ангилал tab is a link to the category screen.

/** Tabs rendered by `BottomBarLink`. */
type BottomBarTabName = "home" | "categories" | "cart" | "account";

const ICONS: Record<BottomBarTabName, LucideIcon> = {
  home: House,
  categories: LayoutGrid,
  cart: ShoppingBag,
  account: User,
};

/** Each tab's link; the account's becomes `/login` when signed out. */
const HREFS: Record<BottomBarTabName, string> = {
  home: "/",
  categories: "/categories",
  cart: "/cart",
  account: "/account",
};

/**
 * A tab is current on its own page: home on `/`, Ангилал on the category screen and every
 * category page, cart on `/cart`, account on its pages.
 */
function isActive(tab: BottomBarTabName, pathname: string): boolean {
  if (tab === "home") return pathname === "/";
  if (tab === "categories") {
    return pathname === "/categories" || pathname.startsWith("/categories/");
  }
  if (tab === "cart") return pathname === "/cart";
  return pathname === "/login" || pathname === "/account" || pathname.startsWith("/account/");
}

/**
 * One labelled link tab, at least 56px tall. The current tab is `text-primary` with
 * `aria-current="page"`. The cart shows its count in a badge when above 0 ("9+" above 9) and in
 * the accessible name, like `CartButton`. The account tab points to `/account` when signed in
 * and `/login` otherwise.
 */
export function BottomBarLink({
  tab,
  count = 0,
  signedIn = false,
}: {
  tab: BottomBarTabName;
  count?: number;
  signedIn?: boolean;
}) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const Icon = ICONS[tab];
  const active = isActive(tab, pathname);
  const href = tab === "account" && !signedIn ? "/login" : HREFS[tab];
  const label = t(`tabs.${tab}`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      aria-label={tab === "cart" ? t("cartButton", { count }) : undefined}
      className={cn(
        "flex h-full w-full flex-col items-center justify-center gap-1 rounded-md transition-colors",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        active ? "text-primary" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <span className="relative">
        <Icon className="size-6" aria-hidden="true" />
        {tab === "cart" && count > 0 ? (
          <Badge
            aria-hidden="true"
            className="absolute -right-2 -top-2 h-4 min-w-4 rounded-full px-1 text-[10px]"
          >
            {count > 9 ? "9+" : count}
          </Badge>
        ) : null}
      </span>
      <span className="text-xs font-medium">{label}</span>
    </Link>
  );
}

/**
 * The bar's frame: a fixed nav below `md` with four equal tabs, above the iPhone safe area. Its
 * whole box, border included, is `--bottom-bar-height`, the space the page leaves for it. On a
 * product page the page's wrapper carries `data-hide-bottom-bar` (see
 * `src/app/(main)/products/[slug]/page.tsx`) and the buy bar takes this box instead.
 */
export function BottomBar({
  home,
  categories,
  cart,
  account,
}: {
  home: ReactNode;
  categories: ReactNode;
  cart: ReactNode;
  account: ReactNode;
}) {
  const t = useTranslations("nav");

  // On a product page the last class hides this bar from the first byte; the buy bar takes the box.
  return (
    <nav
      aria-label={t("main")}
      className="fixed inset-x-0 bottom-0 z-40 h-[var(--bottom-bar-height)] border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden [body:has([data-hide-bottom-bar])_&]:hidden"
    >
      <ul className="grid h-full grid-cols-4">
        <li className="flex">{home}</li>
        <li className="flex">{categories}</li>
        <li className="flex">{cart}</li>
        <li className="flex">{account}</li>
      </ul>
    </nav>
  );
}

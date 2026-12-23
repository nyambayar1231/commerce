// Adapted from saleor-storefront: src/app/(storefront)/[locale]/[channel]/(main)/browse-header-frame.tsx (FSL-1.1-ALv2, Copyright 2026 Saleor Commerce)
// See THIRD_PARTY_LICENSES.md

import { LayoutGrid } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

/**
 * Header frame: the logo, fixed-size slots for nav, search, user menu and cart
 * (filled by the app layer, so later islands don't shift the layout), plus the category screen's
 * link. Below `md` it is not sticky: row one holds the name and the cart, row two the full-width
 * search (the bottom bar is the phone navigation). From `md` it sticks to the top as one row
 * (name, wide search, user menu, cart, and the Ангилал link below `lg`); from `lg` the desktop
 * links sit in a second row. `nav` is hidden below `lg`, where the Ангилал link takes over.
 */
export function HeaderFrame({
  shopName,
  nav,
  search,
  userMenu,
  cart,
}: {
  shopName: ReactNode;
  nav: ReactNode;
  search: ReactNode;
  userMenu: ReactNode;
  cart: ReactNode;
}) {
  const t = useTranslations();

  return (
    <header
      id="storefront-header"
      className="relative z-40 border-b border-border bg-background text-foreground md:sticky md:top-0"
    >
      <div className="container-nav">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-3 md:h-16 md:flex-nowrap md:gap-4 md:pb-0">
          <Link
            href="/"
            className="flex h-14 min-w-0 shrink items-center font-display text-xl font-black text-primary md:h-auto md:shrink-0"
          >
            {shopName}
          </Link>

          <div className="order-3 w-full md:order-2 md:w-auto md:max-w-2xl md:flex-1">{search}</div>

          <div className="order-2 ml-auto flex items-center gap-1 md:order-3 md:shrink-0">
            <div className="hidden md:block">{userMenu}</div>
            {cart}
            <Button asChild variant="ghost" className="hidden md:inline-flex lg:hidden">
              <Link href="/categories">
                <LayoutGrid className="size-5" aria-hidden="true" />
                {t("nav.tabs.categories")}
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="hidden lg:block">
        <nav aria-label={t("nav.main")} className="container-nav flex h-11 items-center">
          {nav}
        </nav>
      </div>
    </header>
  );
}

import { LayoutGrid } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

/**
 * The browse header frame. The app layer fills each slot (some streamed in Suspense), so the
 * static shell never shifts when data arrives.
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
  const t = useTranslations("nav");

  return (
    <header
      id="storefront-header"
      className="relative z-40 border-b border-border bg-background text-foreground md:sticky md:top-0"
    >
      <div className="container-nav">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-3 md:h-16 md:flex-nowrap md:pb-0">
          <Link
            href="/"
            className="flex h-14 min-w-0 shrink items-center font-display text-xl font-black text-primary md:h-auto"
          >
            {shopName}
          </Link>

          <div className="order-3 w-full md:order-2 md:max-w-2xl md:flex-1">{search}</div>

          <div className="order-2 ml-auto flex items-center gap-1 md:order-3">
            <div className="hidden md:flex">{userMenu}</div>
            {cart}
            <Button asChild variant="ghost" className="hidden md:inline-flex lg:hidden">
              <Link href="/categories">
                <LayoutGrid className="size-5" aria-hidden="true" />
                {t("tabs.categories")}
              </Link>
            </Button>
          </div>
        </div>

        <nav aria-label={t("main")} className="hidden h-11 items-center lg:flex">
          {nav}
        </nav>
      </div>
    </header>
  );
}

import { useTranslations } from "next-intl";
import { type ReactNode, Suspense } from "react";
import {
  BottomBarAccountSlot,
  BottomBarCartSlot,
  BottomBarHomeSlot,
  BottomBarTabSkeleton,
  CartButtonSlot,
  CartDrawerSlot,
  CopyrightSlot,
  FooterMenuSkeleton,
  FooterMenuSlot,
  NavSlot,
  NavSlotSkeleton,
  ShopNameSkeleton,
  ShopNameSlot,
  UserMenuSkeleton,
  UserMenuSlot,
} from "@/app/chrome-slots";
import { CartButtonSkeleton } from "@/ui/components/cart/cart-button";
import { CartUIProvider } from "@/ui/components/cart/cart-context";
import { Footer } from "@/ui/components/footer";
import { HeaderFrame } from "@/ui/components/header-frame";
import { BottomBar, BottomBarLink } from "@/ui/components/nav/bottom-bar";
import { SearchBar } from "@/ui/components/nav/search-bar";

/** The browse chrome with each runtime slot in its own Suspense island. */
export function BrowseChrome({ children }: { children: ReactNode }) {
  const t = useTranslations("common");

  return (
    <CartUIProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-button focus:bg-background focus:px-4 focus:py-2 focus:text-foreground"
      >
        {t("skipToContent")}
      </a>

      <HeaderFrame
        shopName={
          <Suspense fallback={<ShopNameSkeleton />}>
            <ShopNameSlot />
          </Suspense>
        }
        nav={
          <Suspense fallback={<NavSlotSkeleton />}>
            <NavSlot />
          </Suspense>
        }
        search={<SearchBar id="header-search" />}
        userMenu={
          <Suspense fallback={<UserMenuSkeleton />}>
            <UserMenuSlot />
          </Suspense>
        }
        cart={
          <Suspense fallback={<CartButtonSkeleton />}>
            <CartButtonSlot />
          </Suspense>
        }
      />

      <Suspense fallback={null}>
        <CartDrawerSlot />
      </Suspense>

      <BottomBar
        home={
          <Suspense fallback={<BottomBarTabSkeleton />}>
            <BottomBarHomeSlot />
          </Suspense>
        }
        categories={
          <Suspense fallback={<BottomBarTabSkeleton />}>
            <BottomBarLink tab="categories" />
          </Suspense>
        }
        cart={
          <Suspense fallback={<BottomBarTabSkeleton />}>
            <BottomBarCartSlot />
          </Suspense>
        }
        account={
          <Suspense fallback={<BottomBarTabSkeleton />}>
            <BottomBarAccountSlot />
          </Suspense>
        }
      />

      <div className="flex min-h-[calc(100dvh-var(--header-height))] flex-col">
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer
          shopName={
            <Suspense fallback={<ShopNameSkeleton />}>
              <ShopNameSlot />
            </Suspense>
          }
          menu={
            <Suspense fallback={<FooterMenuSkeleton />}>
              <FooterMenuSlot />
            </Suspense>
          }
          copyright={
            <Suspense fallback={" "}>
              <CopyrightSlot />
            </Suspense>
          }
        />
      </div>
    </CartUIProvider>
  );
}
